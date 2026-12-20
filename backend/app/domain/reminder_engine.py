"""Kural tabanlı akıllı hatırlatma motoru.

Saf fonksiyonlardan oluşur: veritabanı, HTTP veya sistem saati kullanmaz.
`now` her zaman kullanıcının saat dilimindedir.
"""
from collections import defaultdict
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from statistics import median

from .entities import Habit, HabitKind, HabitLog, Product, ProductStatus, Task

LOOKBACK_DAYS = 28
MIN_HISTORY = 4  # bundan az geçmişle kişiselleştirme yapılmaz
FORGETFUL_RATE = 0.3
LATE_TASK_RATE = 0.4
WASTE_RATE = 0.25
MORNING = time(9, 0)
ITEM_LEAD = timedelta(minutes=15)
FORGETFUL_EXTRA = timedelta(minutes=30)
MOVE_TIME_MINUTES = 45


@dataclass(frozen=True)
class Reminder:
    type: str  # task | item | routine | product
    title: str
    message: str
    remind_at: datetime
    priority: str = "normal"  # normal | high


@dataclass(frozen=True)
class Suggestion:
    type: str  # move_time | forgetful | waste
    message: str
    habit_id: int | None = None
    new_time: time | None = None


@dataclass(frozen=True)
class HabitStats:
    scheduled: int
    missed: int
    streak: int

    @property
    def forgetful(self) -> bool:
        return self.scheduled >= MIN_HISTORY and self.missed / self.scheduled >= FORGETFUL_RATE


def habit_stats(habit: Habit, done_days: set[date], today: date) -> HabitStats:
    """Son 4 haftayı inceler. Bugün henüz bitmediği için kaçırılmış sayılmaz."""
    # Kaydın açıldığı gün sayılmaz: saati geçtikten sonra eklenmiş olabilir.
    start = max(habit.active_from + timedelta(days=1), today - timedelta(days=LOOKBACK_DAYS))
    past = [
        start + timedelta(days=i)
        for i in range((today - start).days)
        if habit.scheduled_on(start + timedelta(days=i))
    ]
    streak = 1 if today in done_days else 0
    for day in reversed(past):
        if day not in done_days:
            break
        streak += 1
    return HabitStats(len(past), sum(d not in done_days for d in past), streak)


def task_lead(tasks: list[Task]) -> timedelta:
    """Görevlerini sık geciktiren kullanıcı daha erken uyarılır."""
    finished = [t for t in tasks if t.completed_at and t.due_at]
    late = sum(t.completed_at > t.due_at for t in finished)
    often_late = len(finished) >= MIN_HISTORY and late / len(finished) >= LATE_TASK_RATE
    return timedelta(hours=3 if often_late else 1)


def waste_rate(products: list[Product]) -> float | None:
    closed = [p for p in products if p.status != ProductStatus.ACTIVE]
    if len(closed) < MIN_HISTORY:
        return None
    return sum(p.status == ProductStatus.WASTED for p in closed) / len(closed)


def product_lead_days(products: list[Product]) -> int:
    """Çok israf eden kullanıcı son kullanma tarihinden daha önce uyarılır."""
    return 5 if (waste_rate(products) or 0) >= WASTE_RATE else 3


def days_left_text(days: int) -> str:
    if days < 0:
        return f"{-days} gün önce geçti"
    return {0: "bugün son gün", 1: "yarın son gün"}.get(days, f"{days} gün kaldı")


def build_reminders(
    now: datetime,
    tasks: list[Task],
    habits: list[Habit],
    logs: list[HabitLog],
    products: list[Product],
    horizon_days: int = 7,
) -> list[Reminder]:
    reminders = [
        *_task_reminders(now, tasks),
        *_habit_reminders(now, habits, logs, horizon_days),
        *_product_reminders(now, products, horizon_days),
    ]
    end = now + timedelta(days=horizon_days)
    return sorted((r for r in reminders if now < r.remind_at <= end), key=lambda r: r.remind_at)


def _next_morning(now: datetime) -> datetime:
    today = datetime.combine(now.date(), MORNING, now.tzinfo)
    if today > now:
        return today
    return datetime.combine(now.date() + timedelta(days=1), MORNING, now.tzinfo)


def _task_reminders(now: datetime, tasks: list[Task]):
    lead = task_lead(tasks)
    for task in tasks:
        if task.completed_at or not task.due_at:
            continue
        due = task.due_at.astimezone(now.tzinfo)
        if due <= now:
            yield Reminder("task", "Geciken görev", task.title, _next_morning(now), "high")
            continue
        yield Reminder("task", "Yaklaşan görev", f"{task.title} ({due:%H:%M})", due - lead)
        yield Reminder("task", "Görev zamanı", task.title, due, "high")


def _habit_reminders(now: datetime, habits: list[Habit], logs: list[HabitLog], horizon_days: int):
    done: dict[int, set[date]] = defaultdict(set)
    for log in logs:
        done[log.habit_id].add(log.day)

    # Aynı saatte alınacak eşyalar tek bildirimde birleştirilir.
    items: dict[tuple[datetime, str], list[str]] = defaultdict(list)
    for habit in habits:
        forgetful = habit_stats(habit, done[habit.id], now.date()).forgetful
        for offset in range(horizon_days + 1):
            day = now.date() + timedelta(days=offset)
            if not habit.scheduled_on(day) or day in done[habit.id]:
                continue
            at = datetime.combine(day, habit.time, now.tzinfo)
            if habit.kind == HabitKind.ITEM:
                at -= ITEM_LEAD
                items[at, "normal"].append(habit.title)
                if forgetful:
                    items[at - FORGETFUL_EXTRA, "high"].append(habit.title)
            else:
                yield Reminder("routine", "Rutin zamanı", habit.title, at)
                if forgetful:
                    yield Reminder(
                        "routine",
                        "Bunu sık atlıyorsun",
                        f"{habit.title} ({habit.time:%H:%M})",
                        at - FORGETFUL_EXTRA,
                        "high",
                    )
    for (at, priority), titles in items.items():
        title = "Sık unuttukların" if priority == "high" else "Çıkmadan yanına al"
        yield Reminder("item", title, ", ".join(titles), at, priority)


def _product_reminders(now: datetime, products: list[Product], horizon_days: int):
    lead = product_lead_days(products)
    active = sorted(
        (p for p in products if p.status == ProductStatus.ACTIVE), key=lambda p: p.expires_on
    )
    first = _next_morning(now)
    for offset in range(horizon_days + 1):
        at = first + timedelta(days=offset)
        due = [
            (p, left)
            for p in active
            if (left := (p.expires_on - at.date()).days) in (lead, 1, 0)
            or (offset == 0 and left < 0)  # tarihi geçenler bir kez, ilk sabah
        ]
        if due:
            yield Reminder(
                "product",
                "Son kullanma tarihi",
                ", ".join(f"{p.name} ({days_left_text(left)})" for p, left in due),
                at,
                "high" if any(left <= 1 for _, left in due) else "normal",
            )


def build_suggestions(
    now: datetime, habits: list[Habit], logs: list[HabitLog], products: list[Product]
) -> list[Suggestion]:
    by_habit: dict[int, list[HabitLog]] = defaultdict(list)
    for log in logs:
        by_habit[log.habit_id].append(log)

    suggestions = []
    for habit in habits:
        own = by_habit[habit.id]
        if habit.kind == HabitKind.ROUTINE and (new_time := _usual_time(now, habit, own)):
            suggestions.append(
                Suggestion(
                    "move_time",
                    f"“{habit.title}” rutinini genelde {new_time:%H:%M} civarında yapıyorsun. "
                    "Hatırlatma saatini buna göre değiştirelim mi?",
                    habit.id,
                    new_time,
                )
            )
        stats = habit_stats(habit, {log.day for log in own}, now.date())
        if stats.forgetful:
            suggestions.append(
                Suggestion(
                    "forgetful",
                    f"“{habit.title}” son 4 haftada {stats.scheduled} günün {stats.missed} "
                    "tanesinde işaretlenmedi. Artık 30 dakika önce de hatırlatıyorum.",
                    habit.id,
                )
            )
    rate = waste_rate(products)
    if rate is not None and rate >= WASTE_RATE:
        suggestions.append(
            Suggestion(
                "waste",
                f"Ürünlerinin %{round(rate * 100)} kadarı çöpe gitmiş. "
                f"Seni {product_lead_days(products)} gün önceden uyarıyorum.",
            )
        )
    return suggestions


def _usual_time(now: datetime, habit: Habit, logs: list[HabitLog]) -> time | None:
    """Rutin genelde başka bir saatte yapılıyorsa o saati (15 dk'ya yuvarlı) döndürür."""
    minutes = []
    for log in logs:
        local = log.completed_at.astimezone(now.tzinfo)
        if log.day > habit.active_from and local.date() == log.day:
            minutes.append(local.hour * 60 + local.minute)
    if len(minutes) < MIN_HISTORY:
        return None
    usual = min(round(median(minutes) / 15) * 15, 23 * 60 + 45)
    if abs(usual - (habit.time.hour * 60 + habit.time.minute)) < MOVE_TIME_MINUTES:
        return None
    return time(usual // 60, usual % 60)
