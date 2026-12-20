from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo

from app.domain.entities import Habit, HabitKind, HabitLog, Product, ProductStatus, Task
from app.domain.reminder_engine import build_reminders, build_suggestions, habit_stats

TZ = ZoneInfo("Europe/Istanbul")
NOW = datetime(2026, 3, 11, 12, 0, tzinfo=TZ)  # Çarşamba
TODAY = NOW.date()
EVERY_DAY = list(range(7))


def habit(id=1, kind=HabitKind.ROUTINE, at=time(20), days=EVERY_DAY, age=60, title="Kitap"):
    return Habit(
        id=id,
        user_id=1,
        kind=kind,
        title=title,
        days=days,
        time=at,
        active_from=TODAY - timedelta(days=age),
    )


def log(days_ago, hour=20, habit_id=1):
    day = TODAY - timedelta(days=days_ago)
    return HabitLog(
        user_id=1,
        habit_id=habit_id,
        day=day,
        completed_at=datetime.combine(day, time(hour), TZ),
    )


def product(name, days, status=ProductStatus.ACTIVE):
    return Product(user_id=1, name=name, expires_on=TODAY + timedelta(days=days), status=status)


def remind(tasks=(), habits=(), logs=(), products=(), days=7):
    return build_reminders(NOW, list(tasks), list(habits), list(logs), list(products), days)


def test_task_is_reminded_one_hour_before_and_on_time():
    due = NOW + timedelta(hours=5)
    result = remind(tasks=[Task(user_id=1, title="Fatura", due_at=due)])
    assert [r.remind_at for r in result] == [due - timedelta(hours=1), due]


def test_user_who_is_often_late_is_warned_three_hours_before():
    old = NOW - timedelta(days=3)
    late = [
        Task(user_id=1, title="x", due_at=old, completed_at=old + timedelta(hours=2))
        for _ in range(4)
    ]
    due = NOW + timedelta(hours=5)
    result = remind(tasks=[*late, Task(user_id=1, title="Fatura", due_at=due)])
    assert result[0].remind_at == due - timedelta(hours=3)


def test_overdue_task_is_repeated_next_morning():
    (r,) = remind(tasks=[Task(user_id=1, title="Fatura", due_at=NOW - timedelta(hours=1))])
    assert r.remind_at == datetime(2026, 3, 12, 9, tzinfo=TZ)


def test_items_with_same_leaving_time_are_grouped():
    items = [
        habit(1, HabitKind.ITEM, time(18), [2], 0, "Anahtar"),
        habit(2, HabitKind.ITEM, time(18), [2], 0, "Cüzdan"),
    ]
    (r,) = remind(habits=items, days=1)
    assert r.message == "Anahtar, Cüzdan"
    assert r.remind_at.time() == time(17, 45)


def test_completed_habit_is_not_reminded_again_today():
    result = remind(habits=[habit()], logs=[log(i) for i in range(28)], days=2)
    assert [r.remind_at.date() for r in result] == [TODAY + timedelta(days=1)]


def test_forgetful_habit_gets_extra_early_reminder():
    result = remind(habits=[habit()], logs=[log(i) for i in range(1, 15)], days=1)
    assert [r.remind_at.time() for r in result] == [time(19, 30), time(20)]


def test_new_habit_is_not_judged():
    assert habit_stats(habit(age=1), set(), TODAY).scheduled == 0


def test_streak_survives_until_today_is_over():
    stats = habit_stats(habit(), {TODAY - timedelta(days=i) for i in (1, 2, 3)}, TODAY)
    assert stats.streak == 3


def test_products_warn_at_three_one_and_zero_days():
    result = remind(products=[product("Süt", 4)])
    assert [r.remind_at.date() for r in result] == [TODAY + timedelta(days=d) for d in (1, 3, 4)]


def test_wasteful_user_is_warned_five_days_before():
    closed = [product("x", -9, ProductStatus.WASTED) for _ in range(4)]
    result = remind(products=[*closed, product("Süt", 6)])
    assert result[0].remind_at.date() == TODAY + timedelta(days=1)


def test_suggests_the_time_the_routine_is_really_done():
    (s,) = build_suggestions(NOW, [habit(at=time(18))], [log(i, 21) for i in range(1, 29)], [])
    assert (s.type, s.new_time) == ("move_time", time(21))


def test_no_suggestions_without_history():
    assert build_suggestions(NOW, [habit(age=0)], [], [product("Süt", 2)]) == []
