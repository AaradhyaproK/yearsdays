import { useState, useMemo } from 'preact/hooks';
import { calculateDaysBetween } from '../../lib/dateTools';
import { formatNumber, type SupportedLocale } from '../../i18n/utils';

export default function DaysBetweenCalculator({ lang }: { lang: SupportedLocale }) {
  const [startYear, setStartYear] = useState('2024');
  const [startMonth, setStartMonth] = useState('1');
  const [startDay, setStartDay] = useState('1');

  const [endYear, setEndYear] = useState('2024');
  const [endMonth, setEndMonth] = useState('12');
  const [endDay, setEndDay] = useState('31');

  const [includeEnd, setIncludeEnd] = useState(false);
  const { result, invalid } = useMemo(() => {
    const fields = [startYear, startMonth, startDay, endYear, endMonth, endDay];
    if (fields.some(value => !value)) return { result: null, invalid: false };
    if (fields.some(value => !/^\d+$/.test(value))) return { result: null, invalid: true };
    try {
      const [sy, sm, sd, ey, em, ed] = fields.map(Number);
      const result = calculateDaysBetween(
        { year: sy, month: sm, day: sd },
        { year: ey, month: em, day: ed },
        includeEnd
      );
      return { result, invalid: false };
    } catch {
      return { result: null, invalid: true };
    }
  }, [startYear, startMonth, startDay, endYear, endMonth, endDay, includeEnd]);

  const isEs = lang === 'es';
  const isPt = lang === 'pt';

  const labels = {
    start: isEs ? 'Fecha Inicial' : isPt ? 'Data Inicial' : 'Start Date',
    end: isEs ? 'Fecha Final' : isPt ? 'Data Final' : 'End Date',
    day: isEs ? 'Día (DD)' : isPt ? 'Dia (DD)' : 'Day (DD)',
    month: isEs ? 'Mes (MM)' : isPt ? 'Mês (MM)' : 'Month (MM)',
    year: isEs ? 'Año (AAAA)' : isPt ? 'Ano (AAAA)' : 'Year (YYYY)',
    exactDuration: isEs ? 'Días naturales' : isPt ? 'Dias corridos' : 'Calendar days',
    dayWord: isEs ? 'día' : isPt ? 'dia' : 'day',
    daysWord: isEs ? 'días' : isPt ? 'dias' : 'days',
    include: isEs ? 'Incluir la fecha final' : isPt ? 'Incluir a data final' : 'Include end date',
    both: isEs ? 'Contando ambas fechas' : isPt ? 'Contando as duas datas' : 'Counting both dates',
    without: isEs ? 'Sin la fecha final' : isPt ? 'Sem a data final' : 'Excluding the end date',
    reverse: isEs ? 'Las fechas se han ordenado de la más antigua a la más reciente.' : isPt ? 'As datas foram ordenadas da mais antiga para a mais recente.' : 'Dates are counted from the earlier date to the later date.',
    invalid: isEs ? 'Introduce fechas válidas entre 1900 y 2100.' : isPt ? 'Insira datas válidas entre 1900 e 2100.' : 'Enter valid dates between 1900 and 2100.',
    note: isEs ? 'Los días hábiles se cuentan de lunes a viernes, sin descontar festivos.' : isPt ? 'Os dias úteis vão de segunda a sexta, sem descontar feriados.' : 'Weekdays count Monday to Friday, including any public holidays.',
    weeks: isEs ? 'Semanas completas' : isPt ? 'Semanas completas' : 'Full weeks',
    workingDays: isEs ? 'Días Hábiles (L-V)' : isPt ? 'Dias Úteis (Seg-Sex)' : 'Working Days (M-F)',
    weekendDays: isEs ? 'Días de Fin de Semana' : isPt ? 'Dias de fim de semana' : 'Weekend Days',
    hours: isEs ? 'Horas (24 por día)' : isPt ? 'Horas (24 por dia)' : 'Hours (24 per day)',
  };

  const dayWord = (n: number) => n === 1 ? labels.dayWord : labels.daysWord;
  const otherDays = result ? result.daysInclusive - Number(includeEnd) : 0;

  return (
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#0f1011] p-6 rounded-[12px] border border-[#23252a]">
        {/* Start Date */}
        <fieldset class="min-w-0">
          <legend class="block text-xs uppercase font-medium text-[#8a8f98] tracking-wider mb-2">
            {labels.start}
          </legend>
          <div class="grid grid-cols-3 gap-2">
            <div>
              <span class="block text-[11px] font-mono text-[#8a8f98] uppercase mb-1">
                {labels.day}
              </span>
              <input
                type="number"
                min="1"
                max="31"
                value={startDay}
                onInput={(e) => { setStartDay((e.target as HTMLInputElement).value); }}
                placeholder="DD"
                aria-label={labels.day}
                class="w-full px-2.5 py-2 text-center rounded-[8px] border border-[#23252a] bg-[#010102] text-[#f7f8f8] text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e6ad2]"
              />
            </div>
            <div>
              <span class="block text-[11px] font-mono text-[#8a8f98] uppercase mb-1">
                {labels.month}
              </span>
              <input
                type="number"
                min="1"
                max="12"
                value={startMonth}
                onInput={(e) => { setStartMonth((e.target as HTMLInputElement).value); }}
                placeholder="MM"
                aria-label={labels.month}
                class="w-full px-2.5 py-2 text-center rounded-[8px] border border-[#23252a] bg-[#010102] text-[#f7f8f8] text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e6ad2]"
              />
            </div>
            <div>
              <span class="block text-[11px] font-mono text-[#8a8f98] uppercase mb-1">
                {labels.year}
              </span>
              <input
                type="number"
                min="1900"
                max="2100"
                value={startYear}
                onInput={(e) => { setStartYear((e.target as HTMLInputElement).value); }}
                placeholder="YYYY"
                aria-label={labels.year}
                class="w-full px-2.5 py-2 text-center rounded-[8px] border border-[#23252a] bg-[#010102] text-[#f7f8f8] text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e6ad2]"
              />
            </div>
          </div>
        </fieldset>

        {/* End Date */}
        <fieldset class="min-w-0">
          <legend class="block text-xs uppercase font-medium text-[#8a8f98] tracking-wider mb-2">
            {labels.end}
          </legend>
          <div class="grid grid-cols-3 gap-2">
            <div>
              <span class="block text-[11px] font-mono text-[#8a8f98] uppercase mb-1">
                {labels.day}
              </span>
              <input
                type="number"
                min="1"
                max="31"
                value={endDay}
                onInput={(e) => { setEndDay((e.target as HTMLInputElement).value); }}
                placeholder="DD"
                aria-label={labels.day}
                class="w-full px-2.5 py-2 text-center rounded-[8px] border border-[#23252a] bg-[#010102] text-[#f7f8f8] text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e6ad2]"
              />
            </div>
            <div>
              <span class="block text-[11px] font-mono text-[#8a8f98] uppercase mb-1">
                {labels.month}
              </span>
              <input
                type="number"
                min="1"
                max="12"
                value={endMonth}
                onInput={(e) => { setEndMonth((e.target as HTMLInputElement).value); }}
                placeholder="MM"
                aria-label={labels.month}
                class="w-full px-2.5 py-2 text-center rounded-[8px] border border-[#23252a] bg-[#010102] text-[#f7f8f8] text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e6ad2]"
              />
            </div>
            <div>
              <span class="block text-[11px] font-mono text-[#8a8f98] uppercase mb-1">
                {labels.year}
              </span>
              <input
                type="number"
                min="1900"
                max="2100"
                value={endYear}
                onInput={(e) => { setEndYear((e.target as HTMLInputElement).value); }}
                placeholder="YYYY"
                aria-label={labels.year}
                class="w-full px-2.5 py-2 text-center rounded-[8px] border border-[#23252a] bg-[#010102] text-[#f7f8f8] text-sm font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5e6ad2]"
              />
            </div>
          </div>
        </fieldset>
      </div>

      <label class="flex gap-3 items-center text-sm cursor-pointer">
        <input type="checkbox" class="size-5 accent-[#5e6ad2]" checked={includeEnd}
          onChange={e => setIncludeEnd(e.currentTarget.checked)} />
        {labels.include}
      </label>

      {invalid && (
        <div role="alert" class="p-3 bg-[#191a1b] border border-red-900/60 rounded-[8px] text-xs text-red-400 font-mono">
          {labels.invalid}
        </div>
      )}

      {result && (
        <div role="status" class="space-y-6">
          <div class="bg-[#0f1011] border border-[#23252a] rounded-[12px] p-6 sm:p-8 text-[#f7f8f8] space-y-4">
            <div class="text-xs uppercase tracking-wider text-[#5e6ad2] font-semibold font-mono">
              {labels.exactDuration}
            </div>
            <div data-testid="day-count" class="text-3xl sm:text-5xl font-mono font-semibold tracking-tight">
              {formatNumber(result.days, lang)} <span class="text-base sm:text-lg font-normal text-[#8a8f98]">{dayWord(result.days)}</span>
            </div>
            <div class="pt-3 text-xs text-[#8a8f98] border-t border-[#18191a] font-mono">
              {includeEnd ? labels.without : labels.both} · {formatNumber(otherDays, lang)} {dayWord(otherDays)}
              {result.isNegative && <p class="mt-2">{labels.reverse}</p>}
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="p-4 bg-[#0f1011] border border-[#23252a] rounded-[8px]">
              <div class="text-[11px] text-[#8a8f98] font-mono uppercase">{labels.weeks}</div>
              <div class="text-lg sm:text-xl font-mono font-semibold text-[#f7f8f8] mt-1">
                {formatNumber(result.weeks, lang)}
              </div>
            </div>
            <div class="p-4 bg-[#0f1011] border border-[#23252a] rounded-[8px]">
              <div class="text-[11px] text-[#8a8f98] font-mono uppercase">{labels.workingDays}</div>
              <div class="text-lg sm:text-xl font-mono font-semibold text-[#f7f8f8] mt-1">
                {formatNumber(result.businessDays, lang)}
              </div>
            </div>
            <div class="p-4 bg-[#0f1011] border border-[#23252a] rounded-[8px]">
              <div class="text-[11px] text-[#8a8f98] font-mono uppercase">{labels.weekendDays}</div>
              <div class="text-lg sm:text-xl font-mono font-semibold text-[#f7f8f8] mt-1">
                {formatNumber(result.weekendDays, lang)}
              </div>
            </div>
            <div class="p-4 bg-[#0f1011] border border-[#23252a] rounded-[8px]">
              <div class="text-[11px] text-[#8a8f98] font-mono uppercase">{labels.hours}</div>
              <div class="text-lg sm:text-xl font-mono font-semibold text-[#f7f8f8] mt-1">
                {formatNumber(result.hours, lang)}
              </div>
            </div>
          </div>

          <p class="text-sm text-[#d0d6e0]">{labels.note}</p>
        </div>
      )}
    </div>
  );
}
