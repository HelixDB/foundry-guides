# Ticket #46035: CSV export has semicolons

Organization: Dunmere Analytics | Requester: Jonah Jarvis <jonah.jarvis@dunmereanalytics.example> | Assignee: Tobias Wren | Group: Tier 1 | Priority: Low | Status: Solved | Type: Question | Tags: export, csv, how_to | Channel: Web | Satisfaction: Not offered

## Jonah Jarvis, 6 Mar 2026 13:20

the usage CSV I downloaded this morning has semicolons between the columns instead of commas. last month's was fine. did you change the format? our import script chokes

## Tobias Wren, 6 Mar 2026 14:02

Hi Jonah,

We haven't changed the export format. The delimiter follows the locale set on your user profile, and some European locales default to semicolons so that decimal commas don't clash. Can you check Profile > Preferences > Number format? If it's set to anything other than "English (US)" that would explain it.

Tobias

## Jonah Jarvis, 6 Mar 2026 14:31

Yes it says German. I'm in Hamburg, I swear I didn't pick that. Switched it, new file is fine. Thanks

## Tobias Wren, 6 Mar 2026 14:33

Glad that sorted it. I'll close this one out.

## System, 6 Mar 2026 14:33

Status changed from Open to Solved.
