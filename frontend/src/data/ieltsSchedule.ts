// Lịch ôn IELTS 6 tháng — dữ liệu sinh từ file Excel thời khoá biểu của
// người dùng (Thoi-khoa-bieu-IELTS-6-thang_Tick-tien-do.xlsx, sheet
// "Lịch học"): 258 buổi, 182 ngày 25/12/2026–24/6/2027. Mỗi buổi giữ
// nguyên ngày/thứ/giai đoạn/khung giờ/nội dung; kind/skills/
// questionTypes/part/tags suy ra từ nội dung để lọc bài học + gắn tips.
// id ổn định s001..s258 — tiến độ lưu ở backend theo id này, ĐỪNG đổi
// thứ tự/id khi sửa file (thêm buổi mới thì thêm id mới ở cuối).

export type ScheduleKind =
  | 'mock' | 'question_type' | 'section' | 'writing'
  | 'speaking' | 'vocabulary' | 'review';

export interface ScheduleSession {
  id: string;
  index: number;
  date: string; // YYYY-MM-DD
  weekday: string;
  phase: string;
  phaseId: string; // diagnostic | phase1..phase4 | reserve
  time: string;
  content: string;
  kind: ScheduleKind;
  skills: string[]; // listening | reading | writing | speaking | vocabulary
  questionTypes: string[]; // mã dạng bài (xem QUESTION_TYPE_NAMES)
  part: number | null; // Listening Section 1-4 / Reading Passage 1-3 = part 5-7
  tags: string[]; // để tips gắn theo thẻ hiện ở mọi buổi khớp
}

export const SCHEDULE_PHASES: { id: string; label: string }[] = [
  { id: 'diagnostic', label: 'Khởi động: đo điểm thật' },
  { id: 'phase1', label: 'Giai đoạn 1: ôn theo dạng bài' },
  { id: 'phase2', label: 'Giai đoạn 2: ôn theo section' },
  { id: 'phase3', label: 'Giai đoạn 3: đề trọn vẹn + sửa điểm yếu' },
  { id: 'phase4', label: 'Giai đoạn 4: thi thật + giảm tải' },
  { id: 'reserve', label: 'Dự phòng: thi lại / nộp chứng chỉ' },
];

/** Nhãn tiếng Việt cho thẻ tips (dạng bài lấy tên từ QUESTION_TYPE_NAMES). */
export const SCHEDULE_TAG_LABELS: Record<string, string> = {
  general: 'Chung cho mọi buổi',
  diagnostic: 'Khởi động: đo điểm thật',
  phase1: 'Giai đoạn 1: ôn theo dạng bài',
  phase2: 'Giai đoạn 2: ôn theo section',
  phase3: 'Giai đoạn 3: đề trọn vẹn + sửa điểm yếu',
  phase4: 'Giai đoạn 4: thi thật + giảm tải',
  reserve: 'Dự phòng: thi lại / nộp chứng chỉ',
  listening: 'Listening',
  reading: 'Reading',
  writing: 'Writing',
  speaking: 'Speaking',
  vocabulary: 'Từ vựng',
  mock: 'Thi thử / đề trọn vẹn',
  writing_task1: 'Writing Task 1',
  writing_task2: 'Writing Task 2',
  writing_task1_line_graph: 'Writing Task 1: Line graph',
  writing_task1_bar_chart: 'Writing Task 1: Bar chart',
  writing_task1_pie_chart: 'Writing Task 1: Pie chart',
  writing_task1_table: 'Writing Task 1: Table',
  writing_task1_combined: 'Writing Task 1: Biểu đồ kết hợp',
  writing_task1_process: 'Writing Task 1: Process',
  writing_task1_map: 'Writing Task 1: Map',
  writing_task2_opinion: 'Writing Task 2: Opinion',
  writing_task2_discussion: 'Writing Task 2: Discussion',
  writing_task2_advantages_disadvantages: 'Writing Task 2: Advantages & Disadvantages',
  writing_task2_problem_solution: 'Writing Task 2: Problem-Solution',
  writing_task2_two_part: 'Writing Task 2: Two-part Question',
  writing_task2_positive_negative: 'Writing Task 2: Positive / Negative Development',
  speaking_part1: 'Speaking Part 1',
  speaking_part2: 'Speaking Part 2',
  speaking_part3: 'Speaking Part 3',
};

export const IELTS_SCHEDULE: ScheduleSession[] = [
 {
  "id": "s001",
  "index": 0,
  "date": "2026-12-25",
  "weekday": "Thứ 6",
  "phase": "Khởi động: đo điểm thật",
  "phaseId": "diagnostic",
  "time": "9:00-10:30",
  "content": "ĐO ĐIỂM WRITING: Task 1 viết 20 phút + Task 2 viết 40 phút, không tra từ điển. 30 phút còn lại tự chấm theo 4 tiêu chí và khoanh 5 lỗi lặp nhiều nhất.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "diagnostic",
   "writing",
   "writing_task1",
   "writing_task2"
  ]
 },
 {
  "id": "s002",
  "index": 1,
  "date": "2026-12-25",
  "weekday": "Thứ 6",
  "phase": "Khởi động: đo điểm thật",
  "phaseId": "diagnostic",
  "time": "15:00-16:30",
  "content": "Chữa Writing: đối chiếu 1 bài mẫu Task 1 và 1 bài mẫu Task 2, ghi vào sổ lỗi: thiếu overview / ý chưa phát triển / lỗi ngữ pháp / từ vựng lặp. Gửi cả 2 bài cho mình chấm.",
  "kind": "writing",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "diagnostic",
   "writing",
   "vocabulary",
   "writing_task1",
   "writing_task2"
  ]
 },
 {
  "id": "s003",
  "index": 2,
  "date": "2026-12-26",
  "weekday": "Thứ 7",
  "phase": "Khởi động: đo điểm thật",
  "phaseId": "diagnostic",
  "time": "20:00-21:00",
  "content": "Chuẩn bị hệ thống: lập sổ lỗi 4 cột (ngày - kỹ năng/dạng bài - vì sao sai - cách sửa), tạo thư mục lưu bài Writing và file ghi âm Speaking, ôn 20 từ học thuật đầu tiên.",
  "kind": "review",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "diagnostic",
   "writing",
   "speaking"
  ]
 },
 {
  "id": "s004",
  "index": 3,
  "date": "2026-12-27",
  "weekday": "Chủ nhật",
  "phase": "Khởi động: đo điểm thật",
  "phaseId": "diagnostic",
  "time": "9:00-10:30",
  "content": "ĐO ĐIỂM LISTENING + READING: làm trọn 1 đề Cambridge trên app, đúng giờ, không dừng audio, không tra từ. Ghi lại band từng kỹ năng.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "diagnostic",
   "listening",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s005",
  "index": 4,
  "date": "2026-12-27",
  "weekday": "Chủ nhật",
  "phase": "Khởi động: đo điểm thật",
  "phaseId": "diagnostic",
  "time": "15:00-16:30",
  "content": "ĐO ĐIỂM SPEAKING: ghi âm trọn Part 1 + Part 2 + Part 3 (30 phút), nghe lại và ghi 5 lỗi rõ nhất (60 phút). Gửi mình band Listening/Reading, 2 bài Writing và file ghi âm để mình chốt điểm yếu.",
  "kind": "review",
  "skills": [
   "listening",
   "reading",
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "diagnostic",
   "listening",
   "reading",
   "writing",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s006",
  "index": 5,
  "date": "2026-12-28",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "LISTENING theo dạng: Form / Note / Table Completion (Section 1). 5 phút xem lỗi cũ, 20 phút làm 2 bài cùng dạng, 25 phút chữa bằng transcript, 10 phút shadowing đoạn sai + ghi từ mới. (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "listening"
  ],
  "questionTypes": [
   "form_completion",
   "note_completion",
   "table_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "form_completion",
   "note_completion",
   "table_completion"
  ]
 },
 {
  "id": "s007",
  "index": 6,
  "date": "2026-12-29",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "READING theo dạng: True / False / Not Given. 20 phút làm các câu dạng này trong 1 passage, 30 phút tìm bằng chứng trong bài cho từng đáp án, 10 phút ghi paraphrase. (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "true_false_not_given"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "true_false_not_given"
  ]
 },
 {
  "id": "s008",
  "index": 7,
  "date": "2026-12-30",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề Education (giáo dục): 15 phút học 15 cụm từ (collocation), không học từ đơn lẻ. SPEAKING Part 1: study, work, hometown: 30 phút trả lời ghi âm, 15 phút nghe lại và sửa phát âm, ngữ pháp.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s009",
  "index": 8,
  "date": "2026-12-31",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Line graph: 20 phút phân tích đề + dàn ý + từ vựng, 20 phút viết, 30 phút đối chiếu bài mẫu, 20 phút viết lại đoạn yếu nhất.",
  "kind": "writing",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary",
   "writing_task1",
   "writing_task1_line_graph"
  ]
 },
 {
  "id": "s010",
  "index": 9,
  "date": "2026-12-31",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "READING theo dạng: Matching Headings. Làm dạng này ở 2 passage (40 phút), chữa và ghi bằng chứng (40 phút), tổng kết quy tắc làm dạng bài vào sổ lỗi (10 phút). (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "matching_headings"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "matching_headings"
  ]
 },
 {
  "id": "s011",
  "index": 10,
  "date": "2027-01-01",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Opinion (agree / disagree): 10 phút dàn ý, 40 phút viết, 40 phút sửa theo 4 tiêu chí và viết lại đoạn yếu nhất. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "writing_task2",
   "writing_task2_opinion"
  ]
 },
 {
  "id": "s012",
  "index": 11,
  "date": "2027-01-01",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "LISTENING theo dạng: Sentence Completion (Section 4) (30 phút làm + 30 phút chữa transcript). SPEAKING Part 2: tả người + Part 3: giáo dục: 30 phút ghi âm, tự nghe lại ngay.",
  "kind": "question_type",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [
   "sentence_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "speaking",
   "sentence_completion",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s013",
  "index": 12,
  "date": "2027-01-02",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: 25 phút ôn từ vựng chủ đề Education (giáo dục), 20 phút đọc lại sổ lỗi tuần này, 15 phút viết lại 5 câu Writing từng sai. Không làm đề mới.",
  "kind": "vocabulary",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary"
  ]
 },
 {
  "id": "s014",
  "index": 13,
  "date": "2027-01-03",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "Mini-test trộn dạng của tuần: Listening (Form / Note / Table Completion (Section 1) + Sentence Completion (Section 4)) và Reading (True / False / Not Given + Matching Headings), làm liền mạch bấm giờ.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [
   "true_false_not_given",
   "matching_headings",
   "form_completion",
   "note_completion",
   "table_completion",
   "sentence_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "reading",
   "true_false_not_given",
   "matching_headings",
   "form_completion",
   "note_completion",
   "table_completion",
   "sentence_completion",
   "mock"
  ]
 },
 {
  "id": "s015",
  "index": 14,
  "date": "2027-01-03",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Chữa mini-test (60 phút): mỗi câu sai ghi rõ sai vì không nghe/đọc kịp, không biết từ, hay hiểu sai logic. SPEAKING mô phỏng ngắn Part 1-2-3 (30 phút) ghi âm.",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s016",
  "index": 15,
  "date": "2027-01-04",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "LISTENING theo dạng: Multiple Choice 1 đáp án (Section 2-3). 5 phút xem lỗi cũ, 20 phút làm 2 bài cùng dạng, 25 phút chữa bằng transcript, 10 phút shadowing đoạn sai + ghi từ mới. (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "listening"
  ],
  "questionTypes": [
   "multiple_choice"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "multiple_choice"
  ]
 },
 {
  "id": "s017",
  "index": 16,
  "date": "2027-01-05",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "READING theo dạng: Yes / No / Not Given. 20 phút làm các câu dạng này trong 1 passage, 30 phút tìm bằng chứng trong bài cho từng đáp án, 10 phút ghi paraphrase. (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "yes_no_not_given"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "yes_no_not_given"
  ]
 },
 {
  "id": "s018",
  "index": 17,
  "date": "2027-01-06",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề Work & business (công việc, kinh doanh): 15 phút học 15 cụm từ (collocation), không học từ đơn lẻ. SPEAKING Part 1: daily routine, hobbies, free time: 30 phút trả lời ghi âm, 15 phút nghe lại và sửa phát âm, ngữ pháp.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s019",
  "index": 18,
  "date": "2027-01-07",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Bar chart: 20 phút phân tích đề + dàn ý + từ vựng, 20 phút viết, 30 phút đối chiếu bài mẫu, 20 phút viết lại đoạn yếu nhất.",
  "kind": "writing",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary",
   "writing_task1",
   "writing_task1_bar_chart"
  ]
 },
 {
  "id": "s020",
  "index": 19,
  "date": "2027-01-07",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "READING theo dạng: Matching Information. Làm dạng này ở 2 passage (40 phút), chữa và ghi bằng chứng (40 phút), tổng kết quy tắc làm dạng bài vào sổ lỗi (10 phút). (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "matching_information"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "matching_information"
  ]
 },
 {
  "id": "s021",
  "index": 20,
  "date": "2027-01-08",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Discussion (both views): 10 phút dàn ý, 40 phút viết, 40 phút sửa theo 4 tiêu chí và viết lại đoạn yếu nhất. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "writing_task2",
   "writing_task2_discussion"
  ]
 },
 {
  "id": "s022",
  "index": 21,
  "date": "2027-01-08",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "LISTENING theo dạng: Choose TWO / THREE from a list (30 phút làm + 30 phút chữa transcript). SPEAKING Part 2: tả địa điểm + Part 3: du lịch, thành phố: 30 phút ghi âm, tự nghe lại ngay.",
  "kind": "question_type",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [
   "list_selection"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "speaking",
   "list_selection",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s023",
  "index": 22,
  "date": "2027-01-09",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: 25 phút ôn từ vựng chủ đề Work & business (công việc, kinh doanh), 20 phút đọc lại sổ lỗi tuần này, 15 phút viết lại 5 câu Writing từng sai. Không làm đề mới.",
  "kind": "vocabulary",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary"
  ]
 },
 {
  "id": "s024",
  "index": 23,
  "date": "2027-01-10",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "Mini-test trộn dạng của tuần: Listening (Multiple Choice 1 đáp án (Section 2-3) + Choose TWO / THREE from a list) và Reading (Yes / No / Not Given + Matching Information), làm liền mạch bấm giờ.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [
   "yes_no_not_given",
   "matching_information",
   "list_selection",
   "multiple_choice"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "reading",
   "yes_no_not_given",
   "matching_information",
   "list_selection",
   "multiple_choice",
   "mock"
  ]
 },
 {
  "id": "s025",
  "index": 24,
  "date": "2027-01-10",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Chữa mini-test (60 phút): mỗi câu sai ghi rõ sai vì không nghe/đọc kịp, không biết từ, hay hiểu sai logic. SPEAKING mô phỏng ngắn Part 1-2-3 (30 phút) ghi âm.",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s026",
  "index": 25,
  "date": "2027-01-11",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "LISTENING theo dạng: Matching (Section 2-3). 5 phút xem lỗi cũ, 20 phút làm 2 bài cùng dạng, 25 phút chữa bằng transcript, 10 phút shadowing đoạn sai + ghi từ mới. (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "listening"
  ],
  "questionTypes": [
   "matching"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "matching"
  ]
 },
 {
  "id": "s027",
  "index": 26,
  "date": "2027-01-12",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "READING theo dạng: Matching Features (người / quan điểm). 20 phút làm các câu dạng này trong 1 passage, 30 phút tìm bằng chứng trong bài cho từng đáp án, 10 phút ghi paraphrase. (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "matching_features"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "matching_features"
  ]
 },
 {
  "id": "s028",
  "index": 27,
  "date": "2027-01-13",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề Technology (công nghệ): 15 phút học 15 cụm từ (collocation), không học từ đơn lẻ. SPEAKING Part 1: food, shopping, weather: 30 phút trả lời ghi âm, 15 phút nghe lại và sửa phát âm, ngữ pháp.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s029",
  "index": 28,
  "date": "2027-01-14",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Pie chart / Table / biểu đồ kết hợp: 20 phút phân tích đề + dàn ý + từ vựng, 20 phút viết, 30 phút đối chiếu bài mẫu, 20 phút viết lại đoạn yếu nhất.",
  "kind": "writing",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary",
   "writing_task1",
   "writing_task1_pie_chart",
   "writing_task1_table",
   "writing_task1_combined"
  ]
 },
 {
  "id": "s030",
  "index": 29,
  "date": "2027-01-14",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "READING theo dạng: Matching Sentence Endings. Làm dạng này ở 2 passage (40 phút), chữa và ghi bằng chứng (40 phút), tổng kết quy tắc làm dạng bài vào sổ lỗi (10 phút). (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "matching_sentence_endings"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "matching_sentence_endings"
  ]
 },
 {
  "id": "s031",
  "index": 30,
  "date": "2027-01-15",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Advantages & Disadvantages: 10 phút dàn ý, 40 phút viết, 40 phút sửa theo 4 tiêu chí và viết lại đoạn yếu nhất. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "writing_task2",
   "writing_task2_advantages_disadvantages"
  ]
 },
 {
  "id": "s032",
  "index": 31,
  "date": "2027-01-15",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "LISTENING theo dạng: Map / Plan Labelling (30 phút làm + 30 phút chữa transcript). SPEAKING Part 2: tả đồ vật + Part 3: công nghệ, tiêu dùng: 30 phút ghi âm, tự nghe lại ngay.",
  "kind": "question_type",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [
   "labelling"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "speaking",
   "labelling",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s033",
  "index": 32,
  "date": "2027-01-16",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: 25 phút ôn từ vựng chủ đề Technology (công nghệ), 20 phút đọc lại sổ lỗi tuần này, 15 phút viết lại 5 câu Writing từng sai. Không làm đề mới.",
  "kind": "vocabulary",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary"
  ]
 },
 {
  "id": "s034",
  "index": 33,
  "date": "2027-01-17",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "Mini-test trộn dạng của tuần: Listening (Matching (Section 2-3) + Map / Plan Labelling) và Reading (Matching Features (người / quan điểm) + Matching Sentence Endings), làm liền mạch bấm giờ.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [
   "matching_features",
   "matching_sentence_endings",
   "labelling",
   "matching"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "reading",
   "matching_features",
   "matching_sentence_endings",
   "labelling",
   "matching",
   "mock"
  ]
 },
 {
  "id": "s035",
  "index": 34,
  "date": "2027-01-17",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Chữa mini-test (60 phút): mỗi câu sai ghi rõ sai vì không nghe/đọc kịp, không biết từ, hay hiểu sai logic. SPEAKING mô phỏng ngắn Part 1-2-3 (30 phút) ghi âm.",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s036",
  "index": 35,
  "date": "2027-01-18",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "LISTENING theo dạng: Summary / Flow-chart Completion. 5 phút xem lỗi cũ, 20 phút làm 2 bài cùng dạng, 25 phút chữa bằng transcript, 10 phút shadowing đoạn sai + ghi từ mới. (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "listening"
  ],
  "questionTypes": [
   "summary_completion",
   "flow_chart_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "summary_completion",
   "flow_chart_completion"
  ]
 },
 {
  "id": "s037",
  "index": 36,
  "date": "2027-01-19",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "READING theo dạng: Summary / Sentence Completion (có hoặc không có word bank). 20 phút làm các câu dạng này trong 1 passage, 30 phút tìm bằng chứng trong bài cho từng đáp án, 10 phút ghi paraphrase. (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "summary_completion",
   "sentence_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "summary_completion",
   "sentence_completion"
  ]
 },
 {
  "id": "s038",
  "index": 37,
  "date": "2027-01-20",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề Environment & health (môi trường, sức khỏe): 15 phút học 15 cụm từ (collocation), không học từ đơn lẻ. SPEAKING Part 1: friends, family, media: 30 phút trả lời ghi âm, 15 phút nghe lại và sửa phát âm, ngữ pháp.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s039",
  "index": 38,
  "date": "2027-01-21",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Process: 20 phút phân tích đề + dàn ý + từ vựng, 20 phút viết, 30 phút đối chiếu bài mẫu, 20 phút viết lại đoạn yếu nhất.",
  "kind": "writing",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary",
   "writing_task1",
   "writing_task1_process"
  ]
 },
 {
  "id": "s040",
  "index": 39,
  "date": "2027-01-21",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "READING theo dạng: Multiple Choice + Short Answer + Diagram Labelling. Làm dạng này ở 2 passage (40 phút), chữa và ghi bằng chứng (40 phút), tổng kết quy tắc làm dạng bài vào sổ lỗi (10 phút). (Vòng 1 - học cách làm, chưa ép giờ)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "diagram_completion",
   "short_answer",
   "multiple_choice"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "diagram_completion",
   "short_answer",
   "multiple_choice"
  ]
 },
 {
  "id": "s041",
  "index": 40,
  "date": "2027-01-22",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Problem-Solution / Causes-Effects: 10 phút dàn ý, 40 phút viết, 40 phút sửa theo 4 tiêu chí và viết lại đoạn yếu nhất. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "writing_task2",
   "writing_task2_problem_solution"
  ]
 },
 {
  "id": "s042",
  "index": 41,
  "date": "2027-01-22",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "LISTENING theo dạng: Short Answer + Diagram Labelling (30 phút làm + 30 phút chữa transcript). SPEAKING Part 2: tả sự kiện, hoạt động + Part 3: môi trường, sức khỏe, công việc: 30 phút ghi âm, tự nghe lại ngay.",
  "kind": "question_type",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [
   "diagram_completion",
   "short_answer"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "speaking",
   "diagram_completion",
   "short_answer",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s043",
  "index": 42,
  "date": "2027-01-23",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: 25 phút ôn từ vựng chủ đề Environment & health (môi trường, sức khỏe), 20 phút đọc lại sổ lỗi tuần này, 15 phút viết lại 5 câu Writing từng sai. Không làm đề mới.",
  "kind": "vocabulary",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary"
  ]
 },
 {
  "id": "s044",
  "index": 43,
  "date": "2027-01-24",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "Mini-test trộn dạng của tuần: Listening (Summary / Flow-chart Completion + Short Answer + Diagram Labelling) và Reading (Summary / Sentence Completion (có hoặc không có word bank) + Multiple Choice + Short Answer + Diagram Labelling), làm liền mạch bấm giờ.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [
   "summary_completion",
   "flow_chart_completion",
   "sentence_completion",
   "diagram_completion",
   "short_answer",
   "multiple_choice"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "reading",
   "summary_completion",
   "flow_chart_completion",
   "sentence_completion",
   "diagram_completion",
   "short_answer",
   "multiple_choice",
   "mock"
  ]
 },
 {
  "id": "s045",
  "index": 44,
  "date": "2027-01-24",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Chữa mini-test (60 phút): mỗi câu sai ghi rõ sai vì không nghe/đọc kịp, không biết từ, hay hiểu sai logic. SPEAKING mô phỏng ngắn Part 1-2-3 (30 phút) ghi âm.",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s046",
  "index": 45,
  "date": "2027-01-25",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "LISTENING theo dạng: Form / Note / Table Completion (Section 1). 5 phút xem lỗi cũ, 20 phút làm 2 bài cùng dạng, 25 phút chữa bằng transcript, 10 phút shadowing đoạn sai + ghi từ mới. (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "listening"
  ],
  "questionTypes": [
   "form_completion",
   "note_completion",
   "table_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "form_completion",
   "note_completion",
   "table_completion"
  ]
 },
 {
  "id": "s047",
  "index": 46,
  "date": "2027-01-26",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "READING theo dạng: True / False / Not Given. 20 phút làm các câu dạng này trong 1 passage, 30 phút tìm bằng chứng trong bài cho từng đáp án, 10 phút ghi paraphrase. (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "true_false_not_given"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "true_false_not_given"
  ]
 },
 {
  "id": "s048",
  "index": 47,
  "date": "2027-01-27",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề Cities & transport (thành phố, giao thông): 15 phút học 15 cụm từ (collocation), không học từ đơn lẻ. SPEAKING Part 1: study, work, hometown: 30 phút trả lời ghi âm, 15 phút nghe lại và sửa phát âm, ngữ pháp.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s049",
  "index": 48,
  "date": "2027-01-28",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Line graph: 20 phút phân tích đề + dàn ý + từ vựng, 20 phút viết, 30 phút đối chiếu bài mẫu, 20 phút viết lại đoạn yếu nhất.",
  "kind": "writing",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary",
   "writing_task1",
   "writing_task1_line_graph"
  ]
 },
 {
  "id": "s050",
  "index": 49,
  "date": "2027-01-28",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "READING theo dạng: Matching Headings. Làm dạng này ở 2 passage (40 phút), chữa và ghi bằng chứng (40 phút), tổng kết quy tắc làm dạng bài vào sổ lỗi (10 phút). (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "matching_headings"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "matching_headings"
  ]
 },
 {
  "id": "s051",
  "index": 50,
  "date": "2027-01-29",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Opinion (agree / disagree): 10 phút dàn ý, 40 phút viết, 40 phút sửa theo 4 tiêu chí và viết lại đoạn yếu nhất. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "writing_task2",
   "writing_task2_opinion"
  ]
 },
 {
  "id": "s052",
  "index": 51,
  "date": "2027-01-29",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "LISTENING theo dạng: Sentence Completion (Section 4) (30 phút làm + 30 phút chữa transcript). SPEAKING Part 2: tả người + Part 3: giáo dục: 30 phút ghi âm, tự nghe lại ngay.",
  "kind": "question_type",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [
   "sentence_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "speaking",
   "sentence_completion",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s053",
  "index": 52,
  "date": "2027-01-30",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: 25 phút ôn từ vựng chủ đề Cities & transport (thành phố, giao thông), 20 phút đọc lại sổ lỗi tuần này, 15 phút viết lại 5 câu Writing từng sai. Không làm đề mới.",
  "kind": "vocabulary",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary"
  ]
 },
 {
  "id": "s054",
  "index": 53,
  "date": "2027-01-31",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "Mini-test trộn dạng của tuần: Listening (Form / Note / Table Completion (Section 1) + Sentence Completion (Section 4)) và Reading (True / False / Not Given + Matching Headings), làm liền mạch bấm giờ.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [
   "true_false_not_given",
   "matching_headings",
   "form_completion",
   "note_completion",
   "table_completion",
   "sentence_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "reading",
   "true_false_not_given",
   "matching_headings",
   "form_completion",
   "note_completion",
   "table_completion",
   "sentence_completion",
   "mock"
  ]
 },
 {
  "id": "s055",
  "index": 54,
  "date": "2027-01-31",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Chữa mini-test (60 phút): mỗi câu sai ghi rõ sai vì không nghe/đọc kịp, không biết từ, hay hiểu sai logic. SPEAKING mô phỏng ngắn Part 1-2-3 (30 phút) ghi âm.",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s056",
  "index": 55,
  "date": "2027-02-01",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "LISTENING theo dạng: Multiple Choice 1 đáp án (Section 2-3). 5 phút xem lỗi cũ, 20 phút làm 2 bài cùng dạng, 25 phút chữa bằng transcript, 10 phút shadowing đoạn sai + ghi từ mới. (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "listening"
  ],
  "questionTypes": [
   "multiple_choice"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "multiple_choice"
  ]
 },
 {
  "id": "s057",
  "index": 56,
  "date": "2027-02-02",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "READING theo dạng: Yes / No / Not Given. 20 phút làm các câu dạng này trong 1 passage, 30 phút tìm bằng chứng trong bài cho từng đáp án, 10 phút ghi paraphrase. (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "yes_no_not_given"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "yes_no_not_given"
  ]
 },
 {
  "id": "s058",
  "index": 57,
  "date": "2027-02-03",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề Media & advertising (truyền thông, quảng cáo): 15 phút học 15 cụm từ (collocation), không học từ đơn lẻ. SPEAKING Part 1: daily routine, hobbies, free time: 30 phút trả lời ghi âm, 15 phút nghe lại và sửa phát âm, ngữ pháp.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s059",
  "index": 58,
  "date": "2027-02-04",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Bar chart: 20 phút phân tích đề + dàn ý + từ vựng, 20 phút viết, 30 phút đối chiếu bài mẫu, 20 phút viết lại đoạn yếu nhất.",
  "kind": "writing",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary",
   "writing_task1",
   "writing_task1_bar_chart"
  ]
 },
 {
  "id": "s060",
  "index": 59,
  "date": "2027-02-04",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "READING theo dạng: Matching Information. Làm dạng này ở 2 passage (40 phút), chữa và ghi bằng chứng (40 phút), tổng kết quy tắc làm dạng bài vào sổ lỗi (10 phút). (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "matching_information"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "matching_information"
  ]
 },
 {
  "id": "s061",
  "index": 60,
  "date": "2027-02-05",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "30 phút, giờ nào tiện",
  "content": "Giao thừa: học nhẹ giữ nhịp - ôn 15 từ trong sổ từ vựng + nói Part 1 chủ đề gia đình, lễ hội 15 phút ghi âm. Không làm đề mới. Buổi nặng bị lỡ sẽ bù ở tuần 22-28/2.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s062",
  "index": 61,
  "date": "2027-02-06",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "30 phút, giờ nào tiện",
  "content": "Mùng 1 Tết: học nhẹ giữ nhịp - ôn 15 từ trong sổ từ vựng + nói Part 1 chủ đề gia đình, lễ hội 15 phút ghi âm. Không làm đề mới. Buổi nặng bị lỡ sẽ bù ở tuần 22-28/2.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s063",
  "index": 62,
  "date": "2027-02-07",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "30 phút, giờ nào tiện",
  "content": "Mùng 2 Tết: học nhẹ giữ nhịp - ôn 15 từ trong sổ từ vựng + nói Part 1 chủ đề gia đình, lễ hội 15 phút ghi âm. Không làm đề mới. Buổi nặng bị lỡ sẽ bù ở tuần 22-28/2.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s064",
  "index": 63,
  "date": "2027-02-08",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "30 phút, giờ nào tiện",
  "content": "Mùng 3 Tết: học nhẹ giữ nhịp - ôn 15 từ trong sổ từ vựng + nói Part 1 chủ đề gia đình, lễ hội 15 phút ghi âm. Không làm đề mới. Buổi nặng bị lỡ sẽ bù ở tuần 22-28/2.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s065",
  "index": 64,
  "date": "2027-02-09",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "READING theo dạng: Matching Features (người / quan điểm). 20 phút làm các câu dạng này trong 1 passage, 30 phút tìm bằng chứng trong bài cho từng đáp án, 10 phút ghi paraphrase. (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "matching_features"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "matching_features"
  ]
 },
 {
  "id": "s066",
  "index": 65,
  "date": "2027-02-10",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề Family & society (gia đình, xã hội): 15 phút học 15 cụm từ (collocation), không học từ đơn lẻ. SPEAKING Part 1: food, shopping, weather: 30 phút trả lời ghi âm, 15 phút nghe lại và sửa phát âm, ngữ pháp.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s067",
  "index": 66,
  "date": "2027-02-11",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Pie chart / Table / biểu đồ kết hợp: 20 phút phân tích đề + dàn ý + từ vựng, 20 phút viết, 30 phút đối chiếu bài mẫu, 20 phút viết lại đoạn yếu nhất.",
  "kind": "writing",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary",
   "writing_task1",
   "writing_task1_pie_chart",
   "writing_task1_table",
   "writing_task1_combined"
  ]
 },
 {
  "id": "s068",
  "index": 67,
  "date": "2027-02-11",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "READING theo dạng: Matching Sentence Endings. Làm dạng này ở 2 passage (40 phút), chữa và ghi bằng chứng (40 phút), tổng kết quy tắc làm dạng bài vào sổ lỗi (10 phút). (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "matching_sentence_endings"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "matching_sentence_endings"
  ]
 },
 {
  "id": "s069",
  "index": 68,
  "date": "2027-02-12",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Advantages & Disadvantages: 10 phút dàn ý, 40 phút viết, 40 phút sửa theo 4 tiêu chí và viết lại đoạn yếu nhất. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "writing_task2",
   "writing_task2_advantages_disadvantages"
  ]
 },
 {
  "id": "s070",
  "index": 69,
  "date": "2027-02-12",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "LISTENING theo dạng: Map / Plan Labelling (30 phút làm + 30 phút chữa transcript). SPEAKING Part 2: tả đồ vật + Part 3: công nghệ, tiêu dùng: 30 phút ghi âm, tự nghe lại ngay.",
  "kind": "question_type",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [
   "labelling"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "speaking",
   "labelling",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s071",
  "index": 70,
  "date": "2027-02-13",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: 25 phút ôn từ vựng chủ đề Family & society (gia đình, xã hội), 20 phút đọc lại sổ lỗi tuần này, 15 phút viết lại 5 câu Writing từng sai. Không làm đề mới.",
  "kind": "vocabulary",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary"
  ]
 },
 {
  "id": "s072",
  "index": 71,
  "date": "2027-02-14",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "Mini-test trộn dạng của tuần: Listening (Matching (Section 2-3) + Map / Plan Labelling) và Reading (Matching Features (người / quan điểm) + Matching Sentence Endings), làm liền mạch bấm giờ.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [
   "matching_features",
   "matching_sentence_endings",
   "labelling",
   "matching"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "reading",
   "matching_features",
   "matching_sentence_endings",
   "labelling",
   "matching",
   "mock"
  ]
 },
 {
  "id": "s073",
  "index": 72,
  "date": "2027-02-14",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Chữa mini-test (60 phút): mỗi câu sai ghi rõ sai vì không nghe/đọc kịp, không biết từ, hay hiểu sai logic. SPEAKING mô phỏng ngắn Part 1-2-3 (30 phút) ghi âm.",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s074",
  "index": 73,
  "date": "2027-02-15",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "LISTENING theo dạng: Summary / Flow-chart Completion. 5 phút xem lỗi cũ, 20 phút làm 2 bài cùng dạng, 25 phút chữa bằng transcript, 10 phút shadowing đoạn sai + ghi từ mới. (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "listening"
  ],
  "questionTypes": [
   "summary_completion",
   "flow_chart_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "summary_completion",
   "flow_chart_completion"
  ]
 },
 {
  "id": "s075",
  "index": 74,
  "date": "2027-02-16",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "READING theo dạng: Summary / Sentence Completion (có hoặc không có word bank). 20 phút làm các câu dạng này trong 1 passage, 30 phút tìm bằng chứng trong bài cho từng đáp án, 10 phút ghi paraphrase. (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "summary_completion",
   "sentence_completion"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "summary_completion",
   "sentence_completion"
  ]
 },
 {
  "id": "s076",
  "index": 75,
  "date": "2027-02-17",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề Culture, travel & sport (văn hóa, du lịch, thể thao): 15 phút học 15 cụm từ (collocation), không học từ đơn lẻ. SPEAKING Part 1: friends, family, media: 30 phút trả lời ghi âm, 15 phút nghe lại và sửa phát âm, ngữ pháp.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s077",
  "index": 76,
  "date": "2027-02-18",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Map: 20 phút phân tích đề + dàn ý + từ vựng, 20 phút viết, 30 phút đối chiếu bài mẫu, 20 phút viết lại đoạn yếu nhất.",
  "kind": "writing",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary",
   "writing_task1",
   "writing_task1_map"
  ]
 },
 {
  "id": "s078",
  "index": 77,
  "date": "2027-02-18",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "READING theo dạng: Multiple Choice + Short Answer + Diagram Labelling. Làm dạng này ở 2 passage (40 phút), chữa và ghi bằng chứng (40 phút), tổng kết quy tắc làm dạng bài vào sổ lỗi (10 phút). (Vòng 2 - bấm giờ như thi thật)",
  "kind": "question_type",
  "skills": [
   "reading"
  ],
  "questionTypes": [
   "diagram_completion",
   "short_answer",
   "multiple_choice"
  ],
  "part": null,
  "tags": [
   "phase1",
   "reading",
   "diagram_completion",
   "short_answer",
   "multiple_choice"
  ]
 },
 {
  "id": "s079",
  "index": 78,
  "date": "2027-02-19",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Two-part Question: 10 phút dàn ý, 40 phút viết, 40 phút sửa theo 4 tiêu chí và viết lại đoạn yếu nhất. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "writing_task2",
   "writing_task2_two_part"
  ]
 },
 {
  "id": "s080",
  "index": 79,
  "date": "2027-02-19",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "LISTENING theo dạng: Short Answer + Diagram Labelling (30 phút làm + 30 phút chữa transcript). SPEAKING Part 2: tả sự kiện, hoạt động + Part 3: môi trường, sức khỏe, công việc: 30 phút ghi âm, tự nghe lại ngay.",
  "kind": "question_type",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [
   "diagram_completion",
   "short_answer"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "speaking",
   "diagram_completion",
   "short_answer",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s081",
  "index": 80,
  "date": "2027-02-20",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: 25 phút ôn từ vựng chủ đề Culture, travel & sport (văn hóa, du lịch, thể thao), 20 phút đọc lại sổ lỗi tuần này, 15 phút viết lại 5 câu Writing từng sai. Không làm đề mới.",
  "kind": "vocabulary",
  "skills": [
   "writing",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "vocabulary"
  ]
 },
 {
  "id": "s082",
  "index": 81,
  "date": "2027-02-21",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "Mini-test trộn dạng của tuần: Listening (Summary / Flow-chart Completion + Short Answer + Diagram Labelling) và Reading (Summary / Sentence Completion (có hoặc không có word bank) + Multiple Choice + Short Answer + Diagram Labelling), làm liền mạch bấm giờ.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [
   "summary_completion",
   "flow_chart_completion",
   "sentence_completion",
   "diagram_completion",
   "short_answer",
   "multiple_choice"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "reading",
   "summary_completion",
   "flow_chart_completion",
   "sentence_completion",
   "diagram_completion",
   "short_answer",
   "multiple_choice",
   "mock"
  ]
 },
 {
  "id": "s083",
  "index": 82,
  "date": "2027-02-21",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Chữa mini-test (60 phút): mỗi câu sai ghi rõ sai vì không nghe/đọc kịp, không biết từ, hay hiểu sai logic. SPEAKING mô phỏng ngắn Part 1-2-3 (30 phút) ghi âm.",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s084",
  "index": 83,
  "date": "2027-02-22",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Bù Tết + dạng yếu nhất Listening: chọn dạng sai nhiều nhất trong sổ lỗi (ưu tiên Multiple Choice / Choose TWO-THREE), làm 2 bài + chữa transcript.",
  "kind": "question_type",
  "skills": [
   "listening"
  ],
  "questionTypes": [
   "list_selection",
   "multiple_choice"
  ],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "list_selection",
   "multiple_choice"
  ]
 },
 {
  "id": "s085",
  "index": 84,
  "date": "2027-02-23",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Bù Tết + dạng yếu nhất Reading: chọn dạng sai nhiều nhất (ưu tiên Yes/No/Not Given / Matching), làm 1 passage + chữa bằng chứng.",
  "kind": "review",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "reading"
  ]
 },
 {
  "id": "s086",
  "index": 85,
  "date": "2027-02-24",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Từ vựng: ôn toàn bộ sổ từ 8 tuần (30 phút). Speaking Part 1-2 chủ đề yếu nhất, ghi âm và sửa (30 phút).",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s087",
  "index": 86,
  "date": "2027-02-25",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "Writing Task 1 dạng yếu nhất (thường là Process / Map / biểu đồ kết hợp): viết trọn bài + đối chiếu mẫu + viết lại.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "writing_task1",
   "writing_task1_combined",
   "writing_task1_process",
   "writing_task1_map"
  ]
 },
 {
  "id": "s088",
  "index": 87,
  "date": "2027-02-25",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Reading: 2 passage chỉ làm các dạng từng sai, chữa kỹ. Tổng kết bảng lỗi Reading của giai đoạn 1.",
  "kind": "review",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "reading"
  ]
 },
 {
  "id": "s089",
  "index": 88,
  "date": "2027-02-26",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "Writing Task 2 dạng yếu nhất: viết trọn bài 40 phút + sửa + gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "writing",
   "writing_task2"
  ]
 },
 {
  "id": "s090",
  "index": 89,
  "date": "2027-02-26",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Listening dạng yếu nhất (30 phút làm + 30 phút chữa). Speaking Part 2-3 chủ đề yếu nhất (30 phút).",
  "kind": "review",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "speaking",
   "speaking_part2"
  ]
 },
 {
  "id": "s091",
  "index": 90,
  "date": "2027-02-27",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "20:00-21:00",
  "content": "Tổng kết giai đoạn 1: đếm lỗi theo từng dạng bài, xếp hạng 3 dạng yếu nhất mỗi kỹ năng để mang sang giai đoạn 2. Ôn từ vựng.",
  "kind": "vocabulary",
  "skills": [
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "vocabulary"
  ]
 },
 {
  "id": "s092",
  "index": 91,
  "date": "2027-02-28",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "9:00-10:30",
  "content": "CHECKPOINT cuối giai đoạn 1: Listening + Reading trọn đề bấm giờ. Ghi band.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "listening",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s093",
  "index": 92,
  "date": "2027-02-28",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 1: ôn theo dạng bài",
  "phaseId": "phase1",
  "time": "15:00-16:30",
  "content": "Chữa checkpoint (60 phút) + Speaking mô phỏng trọn 3 phần ghi âm (30 phút). Gửi mình kết quả để chỉnh giai đoạn 2.",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase1",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s094",
  "index": 93,
  "date": "2027-03-01",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "LISTENING Section 1 trọn vẹn: 10 phút làm đúng 1 lần nghe, 35 phút chữa bằng transcript từng câu sai, 15 phút shadowing + ghi từ. (Vòng 1 - làm trọn section, chữa kỹ)",
  "kind": "section",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": 1,
  "tags": [
   "phase2",
   "listening"
  ]
 },
 {
  "id": "s095",
  "index": 94,
  "date": "2027-03-02",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "READING Passage 1 trọn vẹn: 20 phút làm bấm giờ, 30 phút chữa và tìm bằng chứng, 10 phút ghi paraphrase. (Vòng 1 - làm trọn section, chữa kỹ)",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 5,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s096",
  "index": 95,
  "date": "2027-03-03",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề education (15 phút). SPEAKING Part 1 + Part 2 chủ đề education: 30 phút ghi âm, 15 phút nghe lại sửa lỗi.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "speaking",
   "vocabulary",
   "speaking_part1",
   "speaking_part2"
  ]
 },
 {
  "id": "s097",
  "index": 96,
  "date": "2027-03-04",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Line graph. Viết trọn bài 20 phút bấm giờ, đối chiếu bài mẫu 40 phút, viết lại đoạn yếu 30 phút.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task1_line_graph"
  ]
 },
 {
  "id": "s098",
  "index": 97,
  "date": "2027-03-04",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "READING Passage 2 trọn vẹn (20 phút làm + 40 phút chữa), sau đó làm thêm 1 passage bất kỳ chỉ luyện tốc độ đọc và khoanh vùng đáp án (30 phút).",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 6,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s099",
  "index": 98,
  "date": "2027-03-05",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Opinion. Dàn ý 5 phút, viết 40 phút bấm giờ, sửa và viết lại 45 phút. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task2",
   "writing_task2_opinion"
  ]
 },
 {
  "id": "s100",
  "index": 99,
  "date": "2027-03-05",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "LISTENING Section 2 trọn vẹn (10 phút làm + 35 phút chữa + 15 phút shadowing). SPEAKING Part 3 chủ đề education 30 phút ghi âm.",
  "kind": "section",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": 2,
  "tags": [
   "phase2",
   "listening",
   "speaking",
   "speaking_part3"
  ]
 },
 {
  "id": "s101",
  "index": 100,
  "date": "2027-03-06",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: từ vựng education (25 phút), sổ lỗi section/passage tuần này (20 phút), viết lại 5 câu sai (15 phút).",
  "kind": "vocabulary",
  "skills": [
   "reading",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "vocabulary"
  ]
 },
 {
  "id": "s102",
  "index": 101,
  "date": "2027-03-07",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "Thi thử Listening + Reading trọn đề, đúng giờ thi thật, không tạm dừng. Ghi band.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "listening",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s103",
  "index": 102,
  "date": "2027-03-07",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "Chữa đề thi thử (60 phút) theo từng section/passage, ghi lỗi vào sổ. Speaking Part 2-3 (30 phút) ghi âm.",
  "kind": "review",
  "skills": [
   "reading",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "speaking",
   "speaking_part2"
  ]
 },
 {
  "id": "s104",
  "index": 103,
  "date": "2027-03-08",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "LISTENING Section 3 trọn vẹn: 10 phút làm đúng 1 lần nghe, 35 phút chữa bằng transcript từng câu sai, 15 phút shadowing + ghi từ. (Vòng 1 - làm trọn section, chữa kỹ)",
  "kind": "section",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": 3,
  "tags": [
   "phase2",
   "listening"
  ]
 },
 {
  "id": "s105",
  "index": 104,
  "date": "2027-03-09",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "READING Passage 3 trọn vẹn: 20 phút làm bấm giờ, 30 phút chữa và tìm bằng chứng, 10 phút ghi paraphrase. (Vòng 1 - làm trọn section, chữa kỹ)",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 7,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s106",
  "index": 105,
  "date": "2027-03-10",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề work & business (15 phút). SPEAKING Part 1 + Part 2 chủ đề work & business: 30 phút ghi âm, 15 phút nghe lại sửa lỗi.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "speaking",
   "vocabulary",
   "speaking_part1",
   "speaking_part2"
  ]
 },
 {
  "id": "s107",
  "index": 106,
  "date": "2027-03-11",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Bar chart. Viết trọn bài 20 phút bấm giờ, đối chiếu bài mẫu 40 phút, viết lại đoạn yếu 30 phút.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task1_bar_chart"
  ]
 },
 {
  "id": "s108",
  "index": 107,
  "date": "2027-03-11",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "READING Passage 1 trọn vẹn (20 phút làm + 40 phút chữa), sau đó làm thêm 1 passage bất kỳ chỉ luyện tốc độ đọc và khoanh vùng đáp án (30 phút).",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 5,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s109",
  "index": 108,
  "date": "2027-03-12",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Discussion both views. Dàn ý 5 phút, viết 40 phút bấm giờ, sửa và viết lại 45 phút. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task2",
   "writing_task2_discussion"
  ]
 },
 {
  "id": "s110",
  "index": 109,
  "date": "2027-03-12",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "LISTENING Section 4 trọn vẹn (10 phút làm + 35 phút chữa + 15 phút shadowing). SPEAKING Part 3 chủ đề work & business 30 phút ghi âm.",
  "kind": "section",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": 4,
  "tags": [
   "phase2",
   "listening",
   "speaking",
   "speaking_part3"
  ]
 },
 {
  "id": "s111",
  "index": 110,
  "date": "2027-03-13",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: từ vựng work & business (25 phút), sổ lỗi section/passage tuần này (20 phút), viết lại 5 câu sai (15 phút).",
  "kind": "vocabulary",
  "skills": [
   "reading",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "vocabulary"
  ]
 },
 {
  "id": "s112",
  "index": 111,
  "date": "2027-03-14",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "Thi thử Writing trọn vẹn: Task 1 20 phút + Task 2 40 phút, sau đó tự sửa 30 phút.",
  "kind": "mock",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task2",
   "mock"
  ]
 },
 {
  "id": "s113",
  "index": 112,
  "date": "2027-03-14",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "Speaking mô phỏng trọn Part 1-2-3 ghi âm (30 phút), nghe lại sửa lỗi (30 phút), ôn sổ lỗi tuần (30 phút). Gửi mình bài Writing + ghi âm.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s114",
  "index": 113,
  "date": "2027-03-15",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "LISTENING Section 2 trọn vẹn: 10 phút làm đúng 1 lần nghe, 35 phút chữa bằng transcript từng câu sai, 15 phút shadowing + ghi từ. (Vòng 1 - làm trọn section, chữa kỹ)",
  "kind": "section",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": 2,
  "tags": [
   "phase2",
   "listening"
  ]
 },
 {
  "id": "s115",
  "index": 114,
  "date": "2027-03-16",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "READING Passage 2 trọn vẹn: 20 phút làm bấm giờ, 30 phút chữa và tìm bằng chứng, 10 phút ghi paraphrase. (Vòng 1 - làm trọn section, chữa kỹ)",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 6,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s116",
  "index": 115,
  "date": "2027-03-17",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề technology (15 phút). SPEAKING Part 1 + Part 2 chủ đề technology: 30 phút ghi âm, 15 phút nghe lại sửa lỗi.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "speaking",
   "vocabulary",
   "speaking_part1",
   "speaking_part2"
  ]
 },
 {
  "id": "s117",
  "index": 116,
  "date": "2027-03-18",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Pie chart / Table. Viết trọn bài 20 phút bấm giờ, đối chiếu bài mẫu 40 phút, viết lại đoạn yếu 30 phút.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task1_pie_chart",
   "writing_task1_table"
  ]
 },
 {
  "id": "s118",
  "index": 117,
  "date": "2027-03-18",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "READING Passage 3 trọn vẹn (20 phút làm + 40 phút chữa), sau đó làm thêm 1 passage bất kỳ chỉ luyện tốc độ đọc và khoanh vùng đáp án (30 phút).",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 7,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s119",
  "index": 118,
  "date": "2027-03-19",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Advantages & Disadvantages. Dàn ý 5 phút, viết 40 phút bấm giờ, sửa và viết lại 45 phút. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task2",
   "writing_task2_advantages_disadvantages"
  ]
 },
 {
  "id": "s120",
  "index": 119,
  "date": "2027-03-19",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "LISTENING Section 3 trọn vẹn (10 phút làm + 35 phút chữa + 15 phút shadowing). SPEAKING Part 3 chủ đề technology 30 phút ghi âm.",
  "kind": "section",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": 3,
  "tags": [
   "phase2",
   "listening",
   "speaking",
   "speaking_part3"
  ]
 },
 {
  "id": "s121",
  "index": 120,
  "date": "2027-03-20",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: từ vựng technology (25 phút), sổ lỗi section/passage tuần này (20 phút), viết lại 5 câu sai (15 phút).",
  "kind": "vocabulary",
  "skills": [
   "reading",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "vocabulary"
  ]
 },
 {
  "id": "s122",
  "index": 121,
  "date": "2027-03-21",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "Thi thử Listening + Reading trọn đề, đúng giờ thi thật, không tạm dừng. Ghi band.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "listening",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s123",
  "index": 122,
  "date": "2027-03-21",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "Chữa đề thi thử (60 phút) theo từng section/passage, ghi lỗi vào sổ. Speaking Part 2-3 (30 phút) ghi âm.",
  "kind": "review",
  "skills": [
   "reading",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "speaking",
   "speaking_part2"
  ]
 },
 {
  "id": "s124",
  "index": 123,
  "date": "2027-03-22",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "LISTENING Section 4 trọn vẹn: 10 phút làm đúng 1 lần nghe, 35 phút chữa bằng transcript từng câu sai, 15 phút shadowing + ghi từ. (Vòng 1 - làm trọn section, chữa kỹ)",
  "kind": "section",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": 4,
  "tags": [
   "phase2",
   "listening"
  ]
 },
 {
  "id": "s125",
  "index": 124,
  "date": "2027-03-23",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "READING Passage 3 trọn vẹn: 20 phút làm bấm giờ, 30 phút chữa và tìm bằng chứng, 10 phút ghi paraphrase. (Vòng 1 - làm trọn section, chữa kỹ)",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 7,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s126",
  "index": 125,
  "date": "2027-03-24",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề environment (15 phút). SPEAKING Part 1 + Part 2 chủ đề environment: 30 phút ghi âm, 15 phút nghe lại sửa lỗi.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "speaking",
   "vocabulary",
   "speaking_part1",
   "speaking_part2"
  ]
 },
 {
  "id": "s127",
  "index": 126,
  "date": "2027-03-25",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Biểu đồ kết hợp. Viết trọn bài 20 phút bấm giờ, đối chiếu bài mẫu 40 phút, viết lại đoạn yếu 30 phút.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task1_combined"
  ]
 },
 {
  "id": "s128",
  "index": 127,
  "date": "2027-03-25",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "READING Passage 2 trọn vẹn (20 phút làm + 40 phút chữa), sau đó làm thêm 1 passage bất kỳ chỉ luyện tốc độ đọc và khoanh vùng đáp án (30 phút).",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 6,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s129",
  "index": 128,
  "date": "2027-03-26",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Problem-Solution. Dàn ý 5 phút, viết 40 phút bấm giờ, sửa và viết lại 45 phút. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task2",
   "writing_task2_problem_solution"
  ]
 },
 {
  "id": "s130",
  "index": 129,
  "date": "2027-03-26",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "LISTENING Section 1 trọn vẹn (10 phút làm + 35 phút chữa + 15 phút shadowing). SPEAKING Part 3 chủ đề environment 30 phút ghi âm.",
  "kind": "section",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": 1,
  "tags": [
   "phase2",
   "listening",
   "speaking",
   "speaking_part3"
  ]
 },
 {
  "id": "s131",
  "index": 130,
  "date": "2027-03-27",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: từ vựng environment (25 phút), sổ lỗi section/passage tuần này (20 phút), viết lại 5 câu sai (15 phút).",
  "kind": "vocabulary",
  "skills": [
   "reading",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "vocabulary"
  ]
 },
 {
  "id": "s132",
  "index": 131,
  "date": "2027-03-28",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "Thi thử Writing trọn vẹn: Task 1 20 phút + Task 2 40 phút, sau đó tự sửa 30 phút.",
  "kind": "mock",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task2",
   "mock"
  ]
 },
 {
  "id": "s133",
  "index": 132,
  "date": "2027-03-28",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "Speaking mô phỏng trọn Part 1-2-3 ghi âm (30 phút), nghe lại sửa lỗi (30 phút), ôn sổ lỗi tuần (30 phút). Gửi mình bài Writing + ghi âm.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s134",
  "index": 133,
  "date": "2027-03-29",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "LISTENING Section 1 trọn vẹn: 10 phút làm đúng 1 lần nghe, 35 phút chữa bằng transcript từng câu sai, 15 phút shadowing + ghi từ. (Vòng 2 - đúng giờ thi, không dừng, không nghe/đọc lại)",
  "kind": "section",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": 1,
  "tags": [
   "phase2",
   "listening"
  ]
 },
 {
  "id": "s135",
  "index": 134,
  "date": "2027-03-30",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "READING Passage 1 trọn vẹn: 20 phút làm bấm giờ, 30 phút chữa và tìm bằng chứng, 10 phút ghi paraphrase. (Vòng 2 - đúng giờ thi, không dừng, không nghe/đọc lại)",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 5,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s136",
  "index": 135,
  "date": "2027-03-31",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề health (15 phút). SPEAKING Part 1 + Part 2 chủ đề health: 30 phút ghi âm, 15 phút nghe lại sửa lỗi.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "speaking",
   "vocabulary",
   "speaking_part1",
   "speaking_part2"
  ]
 },
 {
  "id": "s137",
  "index": 136,
  "date": "2027-04-01",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Process. Viết trọn bài 20 phút bấm giờ, đối chiếu bài mẫu 40 phút, viết lại đoạn yếu 30 phút.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task1_process"
  ]
 },
 {
  "id": "s138",
  "index": 137,
  "date": "2027-04-01",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "READING Passage 2 trọn vẹn (20 phút làm + 40 phút chữa), sau đó làm thêm 1 passage bất kỳ chỉ luyện tốc độ đọc và khoanh vùng đáp án (30 phút).",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 6,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s139",
  "index": 138,
  "date": "2027-04-02",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Two-part Question. Dàn ý 5 phút, viết 40 phút bấm giờ, sửa và viết lại 45 phút. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task2",
   "writing_task2_two_part"
  ]
 },
 {
  "id": "s140",
  "index": 139,
  "date": "2027-04-02",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "LISTENING Section 2 trọn vẹn (10 phút làm + 35 phút chữa + 15 phút shadowing). SPEAKING Part 3 chủ đề health 30 phút ghi âm.",
  "kind": "section",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": 2,
  "tags": [
   "phase2",
   "listening",
   "speaking",
   "speaking_part3"
  ]
 },
 {
  "id": "s141",
  "index": 140,
  "date": "2027-04-03",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: từ vựng health (25 phút), sổ lỗi section/passage tuần này (20 phút), viết lại 5 câu sai (15 phút).",
  "kind": "vocabulary",
  "skills": [
   "reading",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "vocabulary"
  ]
 },
 {
  "id": "s142",
  "index": 141,
  "date": "2027-04-04",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "Thi thử Listening + Reading trọn đề, đúng giờ thi thật, không tạm dừng. Ghi band.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "listening",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s143",
  "index": 142,
  "date": "2027-04-04",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "Chữa đề thi thử (60 phút) theo từng section/passage, ghi lỗi vào sổ. Speaking Part 2-3 (30 phút) ghi âm.",
  "kind": "review",
  "skills": [
   "reading",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "speaking",
   "speaking_part2"
  ]
 },
 {
  "id": "s144",
  "index": 143,
  "date": "2027-04-05",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "LISTENING Section 3 trọn vẹn: 10 phút làm đúng 1 lần nghe, 35 phút chữa bằng transcript từng câu sai, 15 phút shadowing + ghi từ. (Vòng 2 - đúng giờ thi, không dừng, không nghe/đọc lại)",
  "kind": "section",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": 3,
  "tags": [
   "phase2",
   "listening"
  ]
 },
 {
  "id": "s145",
  "index": 144,
  "date": "2027-04-06",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "READING Passage 3 trọn vẹn: 20 phút làm bấm giờ, 30 phút chữa và tìm bằng chứng, 10 phút ghi paraphrase. (Vòng 2 - đúng giờ thi, không dừng, không nghe/đọc lại)",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 7,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s146",
  "index": 145,
  "date": "2027-04-07",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề cities & transport (15 phút). SPEAKING Part 1 + Part 2 chủ đề cities & transport: 30 phút ghi âm, 15 phút nghe lại sửa lỗi.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "speaking",
   "vocabulary",
   "speaking_part1",
   "speaking_part2"
  ]
 },
 {
  "id": "s147",
  "index": 146,
  "date": "2027-04-08",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Map. Viết trọn bài 20 phút bấm giờ, đối chiếu bài mẫu 40 phút, viết lại đoạn yếu 30 phút.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task1_map"
  ]
 },
 {
  "id": "s148",
  "index": 147,
  "date": "2027-04-08",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "READING Passage 1 trọn vẹn (20 phút làm + 40 phút chữa), sau đó làm thêm 1 passage bất kỳ chỉ luyện tốc độ đọc và khoanh vùng đáp án (30 phút).",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 5,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s149",
  "index": 148,
  "date": "2027-04-09",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Positive / Negative Development. Dàn ý 5 phút, viết 40 phút bấm giờ, sửa và viết lại 45 phút. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task2",
   "writing_task2_positive_negative"
  ]
 },
 {
  "id": "s150",
  "index": 149,
  "date": "2027-04-09",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "LISTENING Section 4 trọn vẹn (10 phút làm + 35 phút chữa + 15 phút shadowing). SPEAKING Part 3 chủ đề cities & transport 30 phút ghi âm.",
  "kind": "section",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": 4,
  "tags": [
   "phase2",
   "listening",
   "speaking",
   "speaking_part3"
  ]
 },
 {
  "id": "s151",
  "index": 150,
  "date": "2027-04-10",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: từ vựng cities & transport (25 phút), sổ lỗi section/passage tuần này (20 phút), viết lại 5 câu sai (15 phút).",
  "kind": "vocabulary",
  "skills": [
   "reading",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "vocabulary"
  ]
 },
 {
  "id": "s152",
  "index": 151,
  "date": "2027-04-11",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "Thi thử Writing trọn vẹn: Task 1 20 phút + Task 2 40 phút, sau đó tự sửa 30 phút.",
  "kind": "mock",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task2",
   "mock"
  ]
 },
 {
  "id": "s153",
  "index": 152,
  "date": "2027-04-11",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "Speaking mô phỏng trọn Part 1-2-3 ghi âm (30 phút), nghe lại sửa lỗi (30 phút), ôn sổ lỗi tuần (30 phút). Gửi mình bài Writing + ghi âm.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s154",
  "index": 153,
  "date": "2027-04-12",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "LISTENING Section 2 trọn vẹn: 10 phút làm đúng 1 lần nghe, 35 phút chữa bằng transcript từng câu sai, 15 phút shadowing + ghi từ. (Vòng 2 - đúng giờ thi, không dừng, không nghe/đọc lại)",
  "kind": "section",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": 2,
  "tags": [
   "phase2",
   "listening"
  ]
 },
 {
  "id": "s155",
  "index": 154,
  "date": "2027-04-13",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "READING Passage 2 trọn vẹn: 20 phút làm bấm giờ, 30 phút chữa và tìm bằng chứng, 10 phút ghi paraphrase. (Vòng 2 - đúng giờ thi, không dừng, không nghe/đọc lại)",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 6,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s156",
  "index": 155,
  "date": "2027-04-14",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề media (15 phút). SPEAKING Part 1 + Part 2 chủ đề media: 30 phút ghi âm, 15 phút nghe lại sửa lỗi.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "speaking",
   "vocabulary",
   "speaking_part1",
   "speaking_part2"
  ]
 },
 {
  "id": "s157",
  "index": 156,
  "date": "2027-04-15",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Line graph (2 đường / nhiều đường). Viết trọn bài 20 phút bấm giờ, đối chiếu bài mẫu 40 phút, viết lại đoạn yếu 30 phút.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task1_line_graph"
  ]
 },
 {
  "id": "s158",
  "index": 157,
  "date": "2027-04-15",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "READING Passage 3 trọn vẹn (20 phút làm + 40 phút chữa), sau đó làm thêm 1 passage bất kỳ chỉ luyện tốc độ đọc và khoanh vùng đáp án (30 phút).",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 7,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s159",
  "index": 158,
  "date": "2027-04-16",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Opinion (mức độ đồng ý). Dàn ý 5 phút, viết 40 phút bấm giờ, sửa và viết lại 45 phút. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task2",
   "writing_task2_opinion"
  ]
 },
 {
  "id": "s160",
  "index": 159,
  "date": "2027-04-16",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "LISTENING Section 3 trọn vẹn (10 phút làm + 35 phút chữa + 15 phút shadowing). SPEAKING Part 3 chủ đề media 30 phút ghi âm.",
  "kind": "section",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": 3,
  "tags": [
   "phase2",
   "listening",
   "speaking",
   "speaking_part3"
  ]
 },
 {
  "id": "s161",
  "index": 160,
  "date": "2027-04-17",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: từ vựng media (25 phút), sổ lỗi section/passage tuần này (20 phút), viết lại 5 câu sai (15 phút).",
  "kind": "vocabulary",
  "skills": [
   "reading",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "vocabulary"
  ]
 },
 {
  "id": "s162",
  "index": 161,
  "date": "2027-04-18",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "Thi thử Listening + Reading trọn đề, đúng giờ thi thật, không tạm dừng. Ghi band.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "listening",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s163",
  "index": 162,
  "date": "2027-04-18",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "Chữa đề thi thử (60 phút) theo từng section/passage, ghi lỗi vào sổ. Speaking Part 2-3 (30 phút) ghi âm.",
  "kind": "review",
  "skills": [
   "reading",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "speaking",
   "speaking_part2"
  ]
 },
 {
  "id": "s164",
  "index": 163,
  "date": "2027-04-19",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "LISTENING Section 4 trọn vẹn: 10 phút làm đúng 1 lần nghe, 35 phút chữa bằng transcript từng câu sai, 15 phút shadowing + ghi từ. (Vòng 2 - đúng giờ thi, không dừng, không nghe/đọc lại)",
  "kind": "section",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": 4,
  "tags": [
   "phase2",
   "listening"
  ]
 },
 {
  "id": "s165",
  "index": 164,
  "date": "2027-04-20",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "READING Passage 3 trọn vẹn: 20 phút làm bấm giờ, 30 phút chữa và tìm bằng chứng, 10 phút ghi paraphrase. (Vòng 2 - đúng giờ thi, không dừng, không nghe/đọc lại)",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 7,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s166",
  "index": 165,
  "date": "2027-04-21",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Từ vựng chủ đề family & society (15 phút). SPEAKING Part 1 + Part 2 chủ đề family & society: 30 phút ghi âm, 15 phút nghe lại sửa lỗi.",
  "kind": "vocabulary",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "speaking",
   "vocabulary",
   "speaking_part1",
   "speaking_part2"
  ]
 },
 {
  "id": "s167",
  "index": 166,
  "date": "2027-04-22",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 1: Bar chart (so sánh 2 năm). Viết trọn bài 20 phút bấm giờ, đối chiếu bài mẫu 40 phút, viết lại đoạn yếu 30 phút.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task1_bar_chart"
  ]
 },
 {
  "id": "s168",
  "index": 167,
  "date": "2027-04-22",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "READING Passage 2 trọn vẹn (20 phút làm + 40 phút chữa), sau đó làm thêm 1 passage bất kỳ chỉ luyện tốc độ đọc và khoanh vùng đáp án (30 phút).",
  "kind": "section",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": 6,
  "tags": [
   "phase2",
   "reading"
  ]
 },
 {
  "id": "s169",
  "index": 168,
  "date": "2027-04-23",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "WRITING Task 2: Discussion + opinion. Dàn ý 5 phút, viết 40 phút bấm giờ, sửa và viết lại 45 phút. Gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task2",
   "writing_task2_discussion"
  ]
 },
 {
  "id": "s170",
  "index": 169,
  "date": "2027-04-23",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "LISTENING Section 1 trọn vẹn (10 phút làm + 35 phút chữa + 15 phút shadowing). SPEAKING Part 3 chủ đề family & society 30 phút ghi âm.",
  "kind": "section",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": 1,
  "tags": [
   "phase2",
   "listening",
   "speaking",
   "speaking_part3"
  ]
 },
 {
  "id": "s171",
  "index": 170,
  "date": "2027-04-24",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "20:00-21:00",
  "content": "Ôn tập tuần: từ vựng family & society (25 phút), sổ lỗi section/passage tuần này (20 phút), viết lại 5 câu sai (15 phút).",
  "kind": "vocabulary",
  "skills": [
   "reading",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "reading",
   "vocabulary"
  ]
 },
 {
  "id": "s172",
  "index": 171,
  "date": "2027-04-25",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "9:00-10:30",
  "content": "Thi thử Writing trọn vẹn: Task 1 20 phút + Task 2 40 phút, sau đó tự sửa 30 phút.",
  "kind": "mock",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "writing_task1",
   "writing_task2",
   "mock"
  ]
 },
 {
  "id": "s173",
  "index": 172,
  "date": "2027-04-25",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 2: ôn theo section",
  "phaseId": "phase2",
  "time": "15:00-16:30",
  "content": "Speaking mô phỏng trọn Part 1-2-3 ghi âm (30 phút), nghe lại sửa lỗi (30 phút), ôn sổ lỗi tuần (30 phút). Gửi mình bài Writing + ghi âm.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase2",
   "writing",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s174",
  "index": 173,
  "date": "2027-04-26",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "LISTENING section yếu nhất theo sổ lỗi: làm trọn section bấm giờ + chữa transcript + shadowing.",
  "kind": "review",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening"
  ]
 },
 {
  "id": "s175",
  "index": 174,
  "date": "2027-04-27",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "READING passage yếu nhất: làm trọn passage 20 phút + chữa bằng chứng + ghi paraphrase.",
  "kind": "review",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading"
  ]
 },
 {
  "id": "s176",
  "index": 175,
  "date": "2027-04-28",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "SPEAKING mô phỏng trọn Part 1-2-3 ghi âm (30 phút), nghe lại và sửa 5 lỗi rõ nhất (30 phút).",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s177",
  "index": 176,
  "date": "2027-04-29",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 1 dạng yếu nhất: viết 20 phút bấm giờ, đối chiếu mẫu, viết lại.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task1"
  ]
 },
 {
  "id": "s178",
  "index": 177,
  "date": "2027-04-29",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "READING trọn đề 60 phút bấm giờ + chữa nhanh các câu sai 30 phút. Ghi band.",
  "kind": "mock",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s179",
  "index": 178,
  "date": "2027-04-30",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 2 dạng yếu nhất: viết 40 phút bấm giờ, sửa, gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task2"
  ]
 },
 {
  "id": "s180",
  "index": 179,
  "date": "2027-04-30",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "LISTENING trọn đề 30 phút + chữa 30 phút. SPEAKING Part 3 câu hỏi khó 30 phút.",
  "kind": "mock",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "speaking",
   "speaking_part3",
   "mock"
  ]
 },
 {
  "id": "s181",
  "index": 180,
  "date": "2027-05-01",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "Ôn sổ lỗi cả tuần, ôn từ vựng, viết lại câu sai. Chuẩn bị đề thi thử chủ nhật, ngủ sớm.",
  "kind": "vocabulary",
  "skills": [
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "vocabulary"
  ]
 },
 {
  "id": "s182",
  "index": 181,
  "date": "2027-05-02",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "THI THỬ luân phiên: tuần lẻ Listening + Reading trọn đề; tuần chẵn Writing trọn vẹn + Speaking mô phỏng. Đúng giờ, không tạm dừng.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading",
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "reading",
   "writing",
   "speaking",
   "mock"
  ]
 },
 {
  "id": "s183",
  "index": 182,
  "date": "2027-05-02",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "Chữa thi thử và cập nhật bảng band. Nếu thi thử ổn định 7.0 ba lần liên tiếp thì đăng ký thi thật ngay trong tháng 5.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3"
  ]
 },
 {
  "id": "s184",
  "index": 183,
  "date": "2027-05-03",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "LISTENING section yếu nhất theo sổ lỗi: làm trọn section bấm giờ + chữa transcript + shadowing.",
  "kind": "review",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening"
  ]
 },
 {
  "id": "s185",
  "index": 184,
  "date": "2027-05-04",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "READING passage yếu nhất: làm trọn passage 20 phút + chữa bằng chứng + ghi paraphrase.",
  "kind": "review",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading"
  ]
 },
 {
  "id": "s186",
  "index": 185,
  "date": "2027-05-05",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "SPEAKING mô phỏng trọn Part 1-2-3 ghi âm (30 phút), nghe lại và sửa 5 lỗi rõ nhất (30 phút).",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s187",
  "index": 186,
  "date": "2027-05-06",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 1 dạng yếu nhất: viết 20 phút bấm giờ, đối chiếu mẫu, viết lại.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task1"
  ]
 },
 {
  "id": "s188",
  "index": 187,
  "date": "2027-05-06",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "READING trọn đề 60 phút bấm giờ + chữa nhanh các câu sai 30 phút. Ghi band.",
  "kind": "mock",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s189",
  "index": 188,
  "date": "2027-05-07",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 2 dạng yếu nhất: viết 40 phút bấm giờ, sửa, gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task2"
  ]
 },
 {
  "id": "s190",
  "index": 189,
  "date": "2027-05-07",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "LISTENING trọn đề 30 phút + chữa 30 phút. SPEAKING Part 3 câu hỏi khó 30 phút.",
  "kind": "mock",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "speaking",
   "speaking_part3",
   "mock"
  ]
 },
 {
  "id": "s191",
  "index": 190,
  "date": "2027-05-08",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "Ôn sổ lỗi cả tuần, ôn từ vựng, viết lại câu sai. Chuẩn bị đề thi thử chủ nhật, ngủ sớm.",
  "kind": "vocabulary",
  "skills": [
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "vocabulary"
  ]
 },
 {
  "id": "s192",
  "index": 191,
  "date": "2027-05-09",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "THI THỬ luân phiên: tuần lẻ Listening + Reading trọn đề; tuần chẵn Writing trọn vẹn + Speaking mô phỏng. Đúng giờ, không tạm dừng.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading",
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "reading",
   "writing",
   "speaking",
   "mock"
  ]
 },
 {
  "id": "s193",
  "index": 192,
  "date": "2027-05-09",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "Chữa thi thử và cập nhật bảng band. Nếu thi thử ổn định 7.0 ba lần liên tiếp thì đăng ký thi thật ngay trong tháng 5.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3"
  ]
 },
 {
  "id": "s194",
  "index": 193,
  "date": "2027-05-10",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "LISTENING section yếu nhất theo sổ lỗi: làm trọn section bấm giờ + chữa transcript + shadowing.",
  "kind": "review",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening"
  ]
 },
 {
  "id": "s195",
  "index": 194,
  "date": "2027-05-11",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "READING passage yếu nhất: làm trọn passage 20 phút + chữa bằng chứng + ghi paraphrase.",
  "kind": "review",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading"
  ]
 },
 {
  "id": "s196",
  "index": 195,
  "date": "2027-05-12",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "SPEAKING mô phỏng trọn Part 1-2-3 ghi âm (30 phút), nghe lại và sửa 5 lỗi rõ nhất (30 phút).",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s197",
  "index": 196,
  "date": "2027-05-13",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 1 dạng yếu nhất: viết 20 phút bấm giờ, đối chiếu mẫu, viết lại.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task1"
  ]
 },
 {
  "id": "s198",
  "index": 197,
  "date": "2027-05-13",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "READING trọn đề 60 phút bấm giờ + chữa nhanh các câu sai 30 phút. Ghi band.",
  "kind": "mock",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s199",
  "index": 198,
  "date": "2027-05-14",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 2 dạng yếu nhất: viết 40 phút bấm giờ, sửa, gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task2"
  ]
 },
 {
  "id": "s200",
  "index": 199,
  "date": "2027-05-14",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "LISTENING trọn đề 30 phút + chữa 30 phút. SPEAKING Part 3 câu hỏi khó 30 phút.",
  "kind": "mock",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "speaking",
   "speaking_part3",
   "mock"
  ]
 },
 {
  "id": "s201",
  "index": 200,
  "date": "2027-05-15",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "Ôn sổ lỗi cả tuần, ôn từ vựng, viết lại câu sai. Chuẩn bị đề thi thử chủ nhật, ngủ sớm.",
  "kind": "vocabulary",
  "skills": [
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "vocabulary"
  ]
 },
 {
  "id": "s202",
  "index": 201,
  "date": "2027-05-16",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "THI THỬ luân phiên: tuần lẻ Listening + Reading trọn đề; tuần chẵn Writing trọn vẹn + Speaking mô phỏng. Đúng giờ, không tạm dừng.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading",
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "reading",
   "writing",
   "speaking",
   "mock"
  ]
 },
 {
  "id": "s203",
  "index": 202,
  "date": "2027-05-16",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "Chữa thi thử và cập nhật bảng band. Nếu thi thử ổn định 7.0 ba lần liên tiếp thì đăng ký thi thật ngay trong tháng 5.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3"
  ]
 },
 {
  "id": "s204",
  "index": 203,
  "date": "2027-05-17",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "LISTENING section yếu nhất theo sổ lỗi: làm trọn section bấm giờ + chữa transcript + shadowing.",
  "kind": "review",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening"
  ]
 },
 {
  "id": "s205",
  "index": 204,
  "date": "2027-05-18",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "READING passage yếu nhất: làm trọn passage 20 phút + chữa bằng chứng + ghi paraphrase.",
  "kind": "review",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading"
  ]
 },
 {
  "id": "s206",
  "index": 205,
  "date": "2027-05-19",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "SPEAKING mô phỏng trọn Part 1-2-3 ghi âm (30 phút), nghe lại và sửa 5 lỗi rõ nhất (30 phút).",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s207",
  "index": 206,
  "date": "2027-05-20",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 1 dạng yếu nhất: viết 20 phút bấm giờ, đối chiếu mẫu, viết lại.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task1"
  ]
 },
 {
  "id": "s208",
  "index": 207,
  "date": "2027-05-20",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "READING trọn đề 60 phút bấm giờ + chữa nhanh các câu sai 30 phút. Ghi band.",
  "kind": "mock",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s209",
  "index": 208,
  "date": "2027-05-21",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 2 dạng yếu nhất: viết 40 phút bấm giờ, sửa, gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task2"
  ]
 },
 {
  "id": "s210",
  "index": 209,
  "date": "2027-05-21",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "LISTENING trọn đề 30 phút + chữa 30 phút. SPEAKING Part 3 câu hỏi khó 30 phút.",
  "kind": "mock",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "speaking",
   "speaking_part3",
   "mock"
  ]
 },
 {
  "id": "s211",
  "index": 210,
  "date": "2027-05-22",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "Ôn sổ lỗi cả tuần, ôn từ vựng, viết lại câu sai. Chuẩn bị đề thi thử chủ nhật, ngủ sớm.",
  "kind": "vocabulary",
  "skills": [
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "vocabulary"
  ]
 },
 {
  "id": "s212",
  "index": 211,
  "date": "2027-05-23",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "THI THỬ luân phiên: tuần lẻ Listening + Reading trọn đề; tuần chẵn Writing trọn vẹn + Speaking mô phỏng. Đúng giờ, không tạm dừng.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading",
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "reading",
   "writing",
   "speaking",
   "mock"
  ]
 },
 {
  "id": "s213",
  "index": 212,
  "date": "2027-05-23",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "Chữa thi thử và cập nhật bảng band. Nếu thi thử ổn định 7.0 ba lần liên tiếp thì đăng ký thi thật ngay trong tháng 5.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3"
  ]
 },
 {
  "id": "s214",
  "index": 213,
  "date": "2027-05-24",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "LISTENING section yếu nhất theo sổ lỗi: làm trọn section bấm giờ + chữa transcript + shadowing.",
  "kind": "review",
  "skills": [
   "listening"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening"
  ]
 },
 {
  "id": "s215",
  "index": 214,
  "date": "2027-05-25",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "READING passage yếu nhất: làm trọn passage 20 phút + chữa bằng chứng + ghi paraphrase.",
  "kind": "review",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading"
  ]
 },
 {
  "id": "s216",
  "index": 215,
  "date": "2027-05-26",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "SPEAKING mô phỏng trọn Part 1-2-3 ghi âm (30 phút), nghe lại và sửa 5 lỗi rõ nhất (30 phút).",
  "kind": "speaking",
  "skills": [
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "speaking",
   "speaking_part1",
   "speaking_part2",
   "speaking_part3"
  ]
 },
 {
  "id": "s217",
  "index": 216,
  "date": "2027-05-27",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 1 dạng yếu nhất: viết 20 phút bấm giờ, đối chiếu mẫu, viết lại.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task1"
  ]
 },
 {
  "id": "s218",
  "index": 217,
  "date": "2027-05-27",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "READING trọn đề 60 phút bấm giờ + chữa nhanh các câu sai 30 phút. Ghi band.",
  "kind": "mock",
  "skills": [
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "reading",
   "mock"
  ]
 },
 {
  "id": "s219",
  "index": 218,
  "date": "2027-05-28",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "WRITING Task 2 dạng yếu nhất: viết 40 phút bấm giờ, sửa, gửi mình chấm.",
  "kind": "writing",
  "skills": [
   "writing"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "writing",
   "writing_task2"
  ]
 },
 {
  "id": "s220",
  "index": 219,
  "date": "2027-05-28",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "LISTENING trọn đề 30 phút + chữa 30 phút. SPEAKING Part 3 câu hỏi khó 30 phút.",
  "kind": "mock",
  "skills": [
   "listening",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "speaking",
   "speaking_part3",
   "mock"
  ]
 },
 {
  "id": "s221",
  "index": 220,
  "date": "2027-05-29",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "20:00-21:00",
  "content": "Ôn sổ lỗi cả tuần, ôn từ vựng, viết lại câu sai. Chuẩn bị đề thi thử chủ nhật, ngủ sớm.",
  "kind": "vocabulary",
  "skills": [
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "vocabulary"
  ]
 },
 {
  "id": "s222",
  "index": 221,
  "date": "2027-05-30",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "9:00-10:30",
  "content": "THI THỬ luân phiên: tuần lẻ Listening + Reading trọn đề; tuần chẵn Writing trọn vẹn + Speaking mô phỏng. Đúng giờ, không tạm dừng.",
  "kind": "mock",
  "skills": [
   "listening",
   "reading",
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3",
   "listening",
   "reading",
   "writing",
   "speaking",
   "mock"
  ]
 },
 {
  "id": "s223",
  "index": 222,
  "date": "2027-05-30",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 3: đề trọn vẹn + sửa điểm yếu",
  "phaseId": "phase3",
  "time": "15:00-16:30",
  "content": "Chữa thi thử và cập nhật bảng band. Nếu thi thử ổn định 7.0 ba lần liên tiếp thì đăng ký thi thật ngay trong tháng 5.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase3"
  ]
 },
 {
  "id": "s224",
  "index": 223,
  "date": "2027-05-31",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "20:00-21:00",
  "content": "Học nhẹ 1 tiếng: ôn từ vựng và sổ lỗi, nói Part 1 15 phút. Không làm đề mới.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s225",
  "index": 224,
  "date": "2027-06-01",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "20:00-21:00",
  "content": "Học nhẹ 1 tiếng: ôn từ vựng và sổ lỗi, nói Part 1 15 phút. Không làm đề mới.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s226",
  "index": 225,
  "date": "2027-06-02",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "20:00-21:00",
  "content": "Học nhẹ 1 tiếng: ôn từ vựng và sổ lỗi, nói Part 1 15 phút. Không làm đề mới.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s227",
  "index": 226,
  "date": "2027-06-03",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "9:00-10:30",
  "content": "Giảm tải: làm 1 section Listening hoặc 1 passage Reading nhẹ, chữa lỗi cũ. Không học dạng bài mới.",
  "kind": "review",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "listening",
   "reading"
  ]
 },
 {
  "id": "s228",
  "index": 227,
  "date": "2027-06-03",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "15:00-16:30",
  "content": "Speaking Part 1-2 chủ đề quen thuộc ghi âm + đọc lại sổ lỗi và bài Writing mẫu của chính mình. Ngủ sớm, giữ nhịp sinh hoạt như ngày thi.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "writing",
   "speaking",
   "speaking_part1"
  ]
 },
 {
  "id": "s229",
  "index": 228,
  "date": "2027-06-04",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "9:00-10:30",
  "content": "Giảm tải: làm 1 section Listening hoặc 1 passage Reading nhẹ, chữa lỗi cũ. Không học dạng bài mới.",
  "kind": "review",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "listening",
   "reading"
  ]
 },
 {
  "id": "s230",
  "index": 229,
  "date": "2027-06-04",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "15:00-16:30",
  "content": "Speaking Part 1-2 chủ đề quen thuộc ghi âm + đọc lại sổ lỗi và bài Writing mẫu của chính mình. Ngủ sớm, giữ nhịp sinh hoạt như ngày thi.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "writing",
   "speaking",
   "speaking_part1"
  ]
 },
 {
  "id": "s231",
  "index": 230,
  "date": "2027-06-05",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "20:00-21:00",
  "content": "Học nhẹ 1 tiếng: ôn từ vựng và sổ lỗi, nói Part 1 15 phút. Không làm đề mới.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s232",
  "index": 231,
  "date": "2027-06-06",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "9:00-10:30",
  "content": "Giảm tải: làm 1 section Listening hoặc 1 passage Reading nhẹ, chữa lỗi cũ. Không học dạng bài mới.",
  "kind": "review",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "listening",
   "reading"
  ]
 },
 {
  "id": "s233",
  "index": 232,
  "date": "2027-06-06",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "15:00-16:30",
  "content": "Speaking Part 1-2 chủ đề quen thuộc ghi âm + đọc lại sổ lỗi và bài Writing mẫu của chính mình. Ngủ sớm, giữ nhịp sinh hoạt như ngày thi.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "writing",
   "speaking",
   "speaking_part1"
  ]
 },
 {
  "id": "s234",
  "index": 233,
  "date": "2027-06-07",
  "weekday": "Thứ 2",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "20:00-21:00",
  "content": "Học nhẹ 1 tiếng: ôn từ vựng và sổ lỗi, nói Part 1 15 phút. Không làm đề mới.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s235",
  "index": 234,
  "date": "2027-06-08",
  "weekday": "Thứ 3",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "20:00-21:00",
  "content": "Học nhẹ 1 tiếng: ôn từ vựng và sổ lỗi, nói Part 1 15 phút. Không làm đề mới.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s236",
  "index": 235,
  "date": "2027-06-09",
  "weekday": "Thứ 4",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "20:00-21:00",
  "content": "Học nhẹ 1 tiếng: ôn từ vựng và sổ lỗi, nói Part 1 15 phút. Không làm đề mới.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s237",
  "index": 236,
  "date": "2027-06-10",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "9:00-10:30",
  "content": "Giảm tải: làm 1 section Listening hoặc 1 passage Reading nhẹ, chữa lỗi cũ. Không học dạng bài mới.",
  "kind": "review",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "listening",
   "reading"
  ]
 },
 {
  "id": "s238",
  "index": 237,
  "date": "2027-06-10",
  "weekday": "Thứ 5",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "15:00-16:30",
  "content": "Speaking Part 1-2 chủ đề quen thuộc ghi âm + đọc lại sổ lỗi và bài Writing mẫu của chính mình. Ngủ sớm, giữ nhịp sinh hoạt như ngày thi.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "writing",
   "speaking",
   "speaking_part1"
  ]
 },
 {
  "id": "s239",
  "index": 238,
  "date": "2027-06-11",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "9:00-10:30",
  "content": "Giảm tải: làm 1 section Listening hoặc 1 passage Reading nhẹ, chữa lỗi cũ. Không học dạng bài mới.",
  "kind": "review",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "listening",
   "reading"
  ]
 },
 {
  "id": "s240",
  "index": 239,
  "date": "2027-06-11",
  "weekday": "Thứ 6",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "15:00-16:30",
  "content": "Speaking Part 1-2 chủ đề quen thuộc ghi âm + đọc lại sổ lỗi và bài Writing mẫu của chính mình. Ngủ sớm, giữ nhịp sinh hoạt như ngày thi.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "writing",
   "speaking",
   "speaking_part1"
  ]
 },
 {
  "id": "s241",
  "index": 240,
  "date": "2027-06-12",
  "weekday": "Thứ 7",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "20:00-21:00",
  "content": "Học nhẹ 1 tiếng: ôn từ vựng và sổ lỗi, nói Part 1 15 phút. Không làm đề mới.",
  "kind": "speaking",
  "skills": [
   "speaking",
   "vocabulary"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "speaking",
   "vocabulary",
   "speaking_part1"
  ]
 },
 {
  "id": "s242",
  "index": 241,
  "date": "2027-06-13",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "9:00-10:30",
  "content": "Giảm tải: làm 1 section Listening hoặc 1 passage Reading nhẹ, chữa lỗi cũ. Không học dạng bài mới.",
  "kind": "review",
  "skills": [
   "listening",
   "reading"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "listening",
   "reading"
  ]
 },
 {
  "id": "s243",
  "index": 242,
  "date": "2027-06-13",
  "weekday": "Chủ nhật",
  "phase": "Giai đoạn 4: thi thật + giảm tải",
  "phaseId": "phase4",
  "time": "15:00-16:30",
  "content": "Speaking Part 1-2 chủ đề quen thuộc ghi âm + đọc lại sổ lỗi và bài Writing mẫu của chính mình. Ngủ sớm, giữ nhịp sinh hoạt như ngày thi.",
  "kind": "speaking",
  "skills": [
   "writing",
   "speaking"
  ],
  "questionTypes": [],
  "part": null,
  "tags": [
   "phase4",
   "writing",
   "speaking",
   "speaking_part1"
  ]
 },
 {
  "id": "s244",
  "index": 243,
  "date": "2027-06-14",
  "weekday": "Thứ 2",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "20:00-21:00",
  "content": "Dự phòng: ôn nhẹ kỹ năng yếu nhất hoặc kiểm tra tiến độ nộp chứng chỉ. Không học nặng.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s245",
  "index": 244,
  "date": "2027-06-15",
  "weekday": "Thứ 3",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "20:00-21:00",
  "content": "Dự phòng: ôn nhẹ kỹ năng yếu nhất hoặc kiểm tra tiến độ nộp chứng chỉ. Không học nặng.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s246",
  "index": 245,
  "date": "2027-06-16",
  "weekday": "Thứ 4",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "20:00-21:00",
  "content": "Dự phòng: ôn nhẹ kỹ năng yếu nhất hoặc kiểm tra tiến độ nộp chứng chỉ. Không học nặng.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s247",
  "index": 246,
  "date": "2027-06-17",
  "weekday": "Thứ 5",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "9:00-10:30",
  "content": "Dự phòng: nếu chưa đạt band, luyện kỹ năng yếu nhất theo kết quả thi thật; nếu đã đạt, kiểm tra hạn nộp chứng chỉ và hồ sơ xét tốt nghiệp.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s248",
  "index": 247,
  "date": "2027-06-17",
  "weekday": "Thứ 5",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "15:00-16:30",
  "content": "Dự phòng: thi thử lại kỹ năng yếu hoặc hoàn thiện thủ tục nộp chứng chỉ cho Viện Đào tạo Quốc tế.",
  "kind": "mock",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve",
   "mock"
  ]
 },
 {
  "id": "s249",
  "index": 248,
  "date": "2027-06-18",
  "weekday": "Thứ 6",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "9:00-10:30",
  "content": "Dự phòng: nếu chưa đạt band, luyện kỹ năng yếu nhất theo kết quả thi thật; nếu đã đạt, kiểm tra hạn nộp chứng chỉ và hồ sơ xét tốt nghiệp.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s250",
  "index": 249,
  "date": "2027-06-18",
  "weekday": "Thứ 6",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "15:00-16:30",
  "content": "Dự phòng: thi thử lại kỹ năng yếu hoặc hoàn thiện thủ tục nộp chứng chỉ cho Viện Đào tạo Quốc tế.",
  "kind": "mock",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve",
   "mock"
  ]
 },
 {
  "id": "s251",
  "index": 250,
  "date": "2027-06-19",
  "weekday": "Thứ 7",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "20:00-21:00",
  "content": "Dự phòng: ôn nhẹ kỹ năng yếu nhất hoặc kiểm tra tiến độ nộp chứng chỉ. Không học nặng.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s252",
  "index": 251,
  "date": "2027-06-20",
  "weekday": "Chủ nhật",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "9:00-10:30",
  "content": "Dự phòng: nếu chưa đạt band, luyện kỹ năng yếu nhất theo kết quả thi thật; nếu đã đạt, kiểm tra hạn nộp chứng chỉ và hồ sơ xét tốt nghiệp.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s253",
  "index": 252,
  "date": "2027-06-20",
  "weekday": "Chủ nhật",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "15:00-16:30",
  "content": "Dự phòng: thi thử lại kỹ năng yếu hoặc hoàn thiện thủ tục nộp chứng chỉ cho Viện Đào tạo Quốc tế.",
  "kind": "mock",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve",
   "mock"
  ]
 },
 {
  "id": "s254",
  "index": 253,
  "date": "2027-06-21",
  "weekday": "Thứ 2",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "20:00-21:00",
  "content": "Dự phòng: ôn nhẹ kỹ năng yếu nhất hoặc kiểm tra tiến độ nộp chứng chỉ. Không học nặng.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s255",
  "index": 254,
  "date": "2027-06-22",
  "weekday": "Thứ 3",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "20:00-21:00",
  "content": "Dự phòng: ôn nhẹ kỹ năng yếu nhất hoặc kiểm tra tiến độ nộp chứng chỉ. Không học nặng.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s256",
  "index": 255,
  "date": "2027-06-23",
  "weekday": "Thứ 4",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "20:00-21:00",
  "content": "Dự phòng: ôn nhẹ kỹ năng yếu nhất hoặc kiểm tra tiến độ nộp chứng chỉ. Không học nặng.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s257",
  "index": 256,
  "date": "2027-06-24",
  "weekday": "Thứ 5",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "9:00-10:30",
  "content": "Dự phòng: nếu chưa đạt band, luyện kỹ năng yếu nhất theo kết quả thi thật; nếu đã đạt, kiểm tra hạn nộp chứng chỉ và hồ sơ xét tốt nghiệp.",
  "kind": "review",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve"
  ]
 },
 {
  "id": "s258",
  "index": 257,
  "date": "2027-06-24",
  "weekday": "Thứ 5",
  "phase": "Dự phòng: thi lại / nộp chứng chỉ",
  "phaseId": "reserve",
  "time": "15:00-16:30",
  "content": "Dự phòng: thi thử lại kỹ năng yếu hoặc hoàn thiện thủ tục nộp chứng chỉ cho Viện Đào tạo Quốc tế.",
  "kind": "mock",
  "skills": [],
  "questionTypes": [],
  "part": null,
  "tags": [
   "reserve",
   "mock"
  ]
 }
];
