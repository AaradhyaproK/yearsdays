// Keep the public URLs stable when editing the titles.
export const guides = [
  {
    slug: '10000-days-old-milestone',
    title: 'When Will I Be 10,000 Days Old?',
    description: 'Find the date you turn 10,000 days old. See three worked examples, a spreadsheet shortcut and how the count changes if you include your birthday.',
    tool: '/days-alive/',
    action: 'Check my days alive',
    sections: [
      {
        title: 'Add 10,000 calendar days to your birthday',
        text: 'On the day you were born, zero full days had elapsed. One day later, you were one day old. Keep counting that way and you reach 10,000 days at about 27 years and four and a half months. Your birth month and the leap days you cross determine the exact date.',
        link: ['/tools/add-subtract-days/', 'Add 10,000 days to a date'],
      },
      {
        title: 'Three birthdays to check',
        text: 'For example, a person born on 15 June 1999 turns 27 on 15 June 2026. Those 27 years contain seven leap days, including 29 February 2000. That makes 9,862 days. Adding the remaining 138 days lands on 31 October 2026.',
        examples: ['15 June 1999 → 31 October 2026', '1 January 2000 → 19 May 2027', '15 July 2004 → 1 December 2031'],
      },
      {
        title: 'Is your 10,000th day the same date?',
        text: 'If you call your birth date day one, your 10,000th calendar day is one day earlier. In the June example, that is 30 October. When planning a celebration, decide whether to mark day 10,000 or the day you have completed 10,000 days.',
        link: ['/tools/days-between-dates/', 'Verify the count between two dates'],
      },
      {
        title: 'Calculate another milestone in a spreadsheet',
        text: 'With your date of birth in A2, enter the formula below in a separate cell and format that cell as a date. Change 10000 to 5000 or 20000 to plan other milestones.',
        formula: '=A2+10000',
      },
    ],
  },
  {
    slug: 'how-to-calculate-age-for-exam-cutoff',
    title: 'How to Calculate Your Age on an Exam Cutoff Date',
    description: 'Use your date of birth and the cutoff date from an exam notice. Compare examples from the day before a birthday, the birthday itself and the day after.',
    tool: '/age-on-a-date/',
    action: 'Calculate age on a cutoff date',
    sections: [
      {
        title: 'Which date belongs in the second field?',
        text: 'Find the wording “age as on” or “age as of” in the notice. Use that date as the target date, even if you fill out the form earlier. The application deadline and the exam date may be different. If the notice lists a range of eligible birth dates, compare your date directly with that range too.',
      },
      {
        title: 'A birthday one day after the cutoff',
        text: 'Suppose you were born on 15 July 2004. Subtracting 2004 from 2026 gives 22, but you complete your 22nd year only on 15 July. For a cutoff on 14 July you would enter 21 in a field that asks for completed years.',
        examples: ['14 July 2026 → 21 years, 11 months, 29 days', '15 July 2026 → 22 years, 0 months, 0 days', '16 July 2026 → 22 years, 0 months, 1 day'],
      },
      {
        title: 'What to copy into the form',
        text: 'For separate year, month and day fields, copy each number without rounding. Keep a copy of the cutoff date with your result. On a spreadsheet, use a fixed date cell for the cutoff so the result stays the same when you open the file later.',
        link: ['/blog/how-to-calculate-age-in-excel/', 'Use a fixed cutoff date in Excel or Sheets'],
      },
      {
        title: 'What if you were born on 29 February?',
        text: 'YearsDays uses 28 February as the anniversary in a common year. For an application, check the issuing body’s instructions for leap birthdays, allowable dates and any exceptions. A calculated age alone cannot establish eligibility.',
        link: ['/blog/leap-year-birthday-february-29-rules/', 'See how the leap-day calculation works'],
      },
    ],
  },
  {
    slug: 'how-to-calculate-age-in-excel',
    title: 'How to Calculate Age in Excel and Google Sheets',
    description: 'Copy formulas for age today and on a fixed date. Try a birthday example, calculate remaining months and days, and avoid common DATEDIF errors.',
    tool: '/age-on-a-date/',
    action: 'Check a spreadsheet result',
    sections: [
      {
        title: 'Completed years today',
        text: 'Put the date of birth in A2 as a spreadsheet date. In another cell, use the formula below and format the answer as a number. The Y argument counts completed years. The result changes as the spreadsheet recalculates on later dates.',
        formula: '=DATEDIF(A2,TODAY(),"Y")',
      },
      {
        title: 'Age on a fixed date',
        text: 'Enter the cutoff date in B2. With 15 July 2004 in A2 and 14 July 2026 in B2, the formula returns 21. Change B2 to 15 July 2026 and it returns 22. When copying down a list with one shared cutoff, replace B2 with $B$2.',
        formula: '=DATEDIF(A2,B2,"Y")',
        link: ['/blog/how-to-calculate-age-for-exam-cutoff/', 'Work through an exam cutoff example'],
      },
      {
        title: 'Show years, months and remaining days',
        text: 'Put completed months in C2, then use the next three formulas in D2, E2 and F2. The first two split the months into years and months. The last subtracts the anniversary reached after C2 months. For the 14 July example the result is 21 years, 11 months and 29 days.',
        formula: '=DATEDIF(A2,B2,"M")',
        examples: ['D2 → =INT(C2/12)', 'E2 → =MOD(C2,12)', 'F2 → =B2-EDATE(A2,C2)'],
      },
      {
        title: 'Check the boundary cases',
        text: 'Make sure both cells contain dates and the cutoff falls on or after the birth date. Month-end and leap-day rules can differ. Microsoft documents errors in the MD argument of DATEDIF. Test those cases against the convention required by your form before using a formula across a list.',
        link: ['https://support.microsoft.com/en-us/office/datedif-function-25dba1a4-2812-480b-84dd-8b32a451b35c', 'Read Microsoft’s DATEDIF notes'],
      },
    ],
  },
  {
    slug: 'leap-year-birthday-february-29-rules',
    title: 'When Is a February 29 Birthday in a Non-Leap Year?',
    description: 'Compare February 28 and March 1 for a leap-day birthday. Check the next February 29, see a worked age example and learn how YearsDays counts leap days.',
    tool: '/tools/birthday-countdown/',
    action: 'Check my next birthday',
    sections: [
      {
        title: 'Which day does the calculator use?',
        text: 'YearsDays uses the last day of February. In 2027 the countdown for a 29 February birthday ends on 28 February. In 2028 it ends on 29 February. If you celebrate on 1 March, you can enter that date in the countdown instead.',
      },
      {
        title: 'A birthday on 29 February 2004',
        text: 'Compare the dates below in the age calculator. The count of completed years changes on the anniversary used by the calculator. The number of times 29 February has appeared on a calendar is a separate question.',
        examples: ['27 February 2027 → 22 completed years', '28 February 2027 → 23 completed years', '28 February 2028 → 23 completed years', '29 February 2028 → 24 completed years'],
        link: ['/age-on-a-date/', 'Compare ages on two cutoff dates'],
      },
      {
        title: 'Why does February sometimes have 29 days?',
        text: 'In the Gregorian calendar a year divisible by four usually has a leap day. Century years must also be divisible by 400. The year 2000 qualified, while 1900 and 2100 have only 28 days in February. The next leap days after 2026 occur in 2028, 2032 and 2036.',
      },
      {
        title: 'What if a form uses 1 March?',
        text: 'Use the date convention in the instructions for that form. To compare two conventions, run the calculator on both dates and check whether the number of completed years changes. Your total days alive uses actual calendar dates either way.',
        link: ['/days-alive/', 'Count the days since your birth'],
      },
    ],
  },
];
