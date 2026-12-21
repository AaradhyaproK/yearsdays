import { useState, useEffect } from 'preact/hooks';
import { getBirthdayCountdownDetails, type BirthdayCountdownDetails } from '../../lib/dateTools';
import { LOCALES, type SupportedLocale } from '../../i18n/utils';
import { daysInMonth } from '../../lib/age';

interface Props {
  initialDay?: number;
  initialMonth?: number;
  lang?: SupportedLocale;
}

export default function BirthdayCountdownCalculator({ initialDay = 15, initialMonth = 6, lang = 'en' }: Props) {
  const [day, setDay] = useState(String(initialDay));
  const [month, setMonth] = useState(String(initialMonth));
  const [details, setDetails] = useState<BirthdayCountdownDetails | null>(null);

  const labels = lang === 'es' ? {
    enter: 'Introduce tu cumpleaños', day: 'Día', month: 'Mes', next: 'Próximo cumpleaños',
    today: '¡Feliz cumpleaños!', days: 'Días', hours: 'Horas', minutes: 'Min', seconds: 'Seg',
    upcoming: 'Día de la semana de tus próximos cinco cumpleaños', error: 'Comprueba el día y el mes.',
  } : lang === 'pt' ? {
    enter: 'Informe seu aniversário', day: 'Dia', month: 'Mês', next: 'Próximo aniversário',
    today: 'Feliz aniversário!', days: 'Dias', hours: 'Horas', minutes: 'Min', seconds: 'Seg',
    upcoming: 'Dia da semana dos próximos cinco aniversários', error: 'Confira o dia e o mês.',
  } : {
    enter: 'Enter your birthday', day: 'Day', month: 'Month', next: 'Next birthday countdown',
    today: 'Happy birthday!', days: 'Days', hours: 'Hours', minutes: 'Mins', seconds: 'Secs',
    upcoming: 'Weekdays of your next five birthdays', error: 'Check the day and month.',
  };
  const d = Number(day);
  const m = Number(month);
  const valid = /^\d+$/.test(day) && /^\d+$/.test(month) && d >= 1 && d <= daysInMonth(2000, m);
  useEffect(() => {
    if (!valid) {
      setDetails(null);
      return;
    }
    const update = () => {
      if (document.visibilityState === 'visible') {
        setDetails(getBirthdayCountdownDetails({ month: m, day: d }, new Date(), LOCALES[lang].bcp47));
      }
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [valid, d, m, lang]);

  return (
    <div class="space-y-6">
      <div class="bg-[#0f1011] border border-[#23252a] p-6 rounded-[12px] space-y-4">
        <p class="block text-xs uppercase font-medium text-[#8a8f98] tracking-wider">
          {labels.enter}
        </p>
        <div class="flex items-center gap-3">
          <div class="flex-1">
            <label htmlFor="bday-countdown-day" class="block text-[11px] text-[#62666d] mb-1 font-mono uppercase">{labels.day}</label>
            <input
              id="bday-countdown-day"
              aria-label={labels.day}
              type="number"
              min="1"
              max="31"
              value={day}
              onInput={(e) => setDay((e.target as HTMLInputElement).value)}
              placeholder={labels.day}
              class="w-full px-3 py-2 text-center rounded-[8px] border border-[#23252a] bg-[#010102] text-[#f7f8f8] text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e6ad2]"
            />
          </div>
          <div class="flex-1">
            <label htmlFor="bday-countdown-month" class="block text-[11px] text-[#62666d] mb-1 font-mono uppercase">{labels.month}</label>
            <input
              id="bday-countdown-month"
              aria-label={labels.month}
              type="number"
              min="1"
              max="12"
              value={month}
              onInput={(e) => setMonth((e.target as HTMLInputElement).value)}
              placeholder={labels.month}
              class="w-full px-3 py-2 text-center rounded-[8px] border border-[#23252a] bg-[#010102] text-[#f7f8f8] text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e6ad2]"
            />
          </div>
        </div>
      </div>

      {day && month && !valid && <p role="alert">{labels.error}</p>}
      {valid && details && (
        <div class="space-y-4">
          <div class="bg-[#0f1011] border border-[#23252a] rounded-[12px] p-6 sm:p-8 text-[#f7f8f8] shadow-sm space-y-4 text-center">
            <div class="text-xs uppercase tracking-wider text-[#5e6ad2] font-semibold font-mono">
              {labels.next}
            </div>
            {details.isToday ? (
              <div class="text-2xl sm:text-3xl font-semibold text-[#f7f8f8] py-4">
                {labels.today}
              </div>
            ) : (
              <div class="grid grid-cols-4 gap-2 sm:gap-3 py-2">
                <div class="px-1 py-4 sm:px-4 bg-[#141516] border border-[#23252a] rounded-[8px]">
                  <div class="text-2xl sm:text-4xl font-mono font-semibold text-[#f7f8f8]">{details.daysRemaining}</div>
                  <div class="text-[10px] uppercase font-mono text-[#8a8f98] mt-1">{labels.days}</div>
                </div>
                <div class="px-1 py-4 sm:px-4 bg-[#141516] border border-[#23252a] rounded-[8px]">
                  <div class="text-2xl sm:text-4xl font-mono font-semibold text-[#f7f8f8]">{details.hoursRemaining}</div>
                  <div class="text-[10px] uppercase font-mono text-[#8a8f98] mt-1">{labels.hours}</div>
                </div>
                <div class="px-1 py-4 sm:px-4 bg-[#141516] border border-[#23252a] rounded-[8px]">
                  <div class="text-2xl sm:text-4xl font-mono font-semibold text-[#f7f8f8]">{details.minutesRemaining}</div>
                  <div class="text-[10px] uppercase font-mono text-[#8a8f98] mt-1">{labels.minutes}</div>
                </div>
                <div class="px-1 py-4 sm:px-4 bg-[#141516] border border-[#23252a] rounded-[8px]">
                  <div class="text-2xl sm:text-4xl font-mono font-semibold text-[#f7f8f8]">{details.secondsRemaining}</div>
                  <div class="text-[10px] uppercase font-mono text-[#8a8f98] mt-1">{labels.seconds}</div>
                </div>
              </div>
            )}
          </div>

          <div class="bg-[#0f1011] border border-[#23252a] p-5 rounded-[12px] space-y-3">
            <h3 class="text-xs font-semibold text-[#8a8f98] uppercase font-mono tracking-wider">
              {labels.upcoming}
            </h3>
            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              {details.upcomingDaysOfWeek.map((item) => (
                <div key={item.year} class="p-3 bg-[#141516] border border-[#23252a] rounded-[8px]">
                  <div class="font-mono font-medium text-[#f7f8f8]">{item.year}</div>
                  <div class="text-[#8a8f98] mt-0.5">{item.dayName}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
