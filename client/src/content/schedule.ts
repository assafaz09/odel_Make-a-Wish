export type ScheduleStop = {
  id: string
  clock: string
  range: string
  title: string
  address: string | null
}

export const scheduleStops: readonly ScheduleStop[] = [
  {
    id: 'landing',
    clock: '9:00',
    range: '9:00',
    title: 'נחיתה בנתב״ג',
    address: null,
  },
  {
    id: 'studio',
    clock: '10:00',
    range: '10:00–12:00',
    title: 'סדנא בפ״ת וקבלת ציוד אומנות',
    address: 'סטודיו גליהטה, קרית מטלון, כניסה מרחוב יעקב כהן, בית שני מימין',
  },
  {
    id: 'alfredo',
    clock: '12:30',
    range: '12:30–14:30',
    title: 'מסעדת אלפרדו',
    address: 'שלמה מלצר 94, פ״ת',
  },
  {
    id: 'gilat',
    clock: '15:00',
    range: '15:00–16:00',
    title: 'הגעה למשרדי גילת למסירת הציוד והכלב',
    address: 'יגיע כפיים 21, פ״ת',
  },
]
