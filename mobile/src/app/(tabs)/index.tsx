import { useState } from 'react';

import { useAssistant } from '../../application/AssistantProvider';
import { Dashboard, type Form } from '../../presentation/Dashboard';
import { HabitForm } from '../../presentation/forms/HabitForm';
import { ProductForm } from '../../presentation/forms/ProductForm';
import { TaskForm } from '../../presentation/forms/TaskForm';
import { Banner, Screen } from '../../presentation/ui';

export default function Today() {
  const { data, notificationsOff } = useAssistant();
  const [form, setForm] = useState<Form | null>(null);
  const close = () => setForm(null);
  return (
    <Screen>
      {notificationsOff && (
        <Banner
          kind="warning"
          text="Bildirimler kapalı. Hatırlatma almak için telefon ayarlarından Smart Step bildirimlerine izin ver."
        />
      )}
      {data && <Dashboard data={data} open={setForm} />}
      {form?.type === 'task' && <TaskForm task={form.task} forToday onClose={close} />}
      {form?.type === 'habit' && <HabitForm kind={form.kind} habit={form.habit} onClose={close} />}
      {form?.type === 'product' && <ProductForm product={form.product} onClose={close} />}
    </Screen>
  );
}
