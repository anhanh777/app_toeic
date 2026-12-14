import { useState } from 'react';
import { Link } from 'react-router-dom';

// Trang "Bí kíp": mẹo + ngữ pháp hay gặp + bẫy + checklist cho từng Part
// TOEIC. Nội dung tĩnh, bấm Part nào mở kíp của Part đó.
type Tip = {
  part: number;
  icon: string;
  title: string;
  meta: string;
  goal: string;
  tricks: string[];
  grammar: string[];
  traps: string[];
  checklist: string[];
  example: string;
  types: string[];
  vocab: string[];
  time: string;
  deep?: string[];
};

const TIPS: Tip[] = [
  {
    part: 1, icon: '🖼️', title: 'Part 1 — Mô tả tranh', meta: '6 câu · nghe 1 lần',
    goal: 'Chọn câu mô tả đúng nhất bức tranh. Đây là Part dễ ăn điểm nhất nếu nhìn tranh kỹ trước khi nghe.',
    tricks: [
      'Nhìn tranh trước: đếm người, xác định hành động chính, vị trí (trước/sau/cạnh), đồ vật nổi bật.',
      'Nghe động từ trước: đáp án đúng thường khớp hành động đang diễn ra (is/are + V-ing).',
      'Loại ngay câu nhắc đồ vật/người không có trong tranh.',
      'Tranh không người: tập trung trạng thái đồ vật (is parked, are stacked, is covered with…).',
      'Cảnh giác is/are being + V3: nghĩa là đang có người thao tác ngay lúc đó, tranh không người thì rất đáng ngờ.',
    ],
    grammar: [
      'Hiện tại tiếp diễn: A man is spreading a map on a car.',
      'Bị động trạng thái: The chairs are arranged in rows. / The door is closed.',
      'Giới từ vị trí: next to, in front of, behind, between, on top of, along.',
      'There is/are + danh từ: There are boxes under the desk.',
    ],
    traps: [
      'Từ nghe giống nhau: copy/coffee, cart/card, walk/work — nghe cả câu, đừng bắt 1 từ.',
      'Câu đúng một nửa: đúng người nhưng sai hành động, hoặc đúng hành động sai vị trí.',
      'Đáp án dùng từ trong tranh nhưng quan hệ sai (người cầm ô ≠ ô đang mở).',
    ],
    checklist: ['Đếm người + hành động chính', 'Ghi nhớ 3 đồ vật nổi bật', 'Loại câu sai đồ vật trước'],
    example: 'Tranh: người đàn ông trải bản đồ trên ô tô. Đúng: “A man is spreading a map on a car.” Bẫy: “putting fuel into a car” — có xe nhưng sai hành động.',
    types: ["Người + hành động", "Vật + trạng thái/vị trí", "Tranh không người"],
    vocab: ["wear, hold, carry, arrange, stack, hang, park, cover", "in a row, on the shelf, along the road, in the background"],
    time: 'Nghe 1 lần, khoảng 5 giây nhìn tranh trước mỗi câu; lỡ câu này bỏ ngay sang câu sau.',
  },
  {
    part: 2, icon: '❓', title: 'Part 2 — Hỏi & đáp', meta: '25 câu · nghe 1 lần',
    goal: 'Nghe câu hỏi/câu nói, chọn phản hồi hợp lý nhất trong 3 lựa chọn.',
    tricks: [
      'Bắt từ hỏi đầu câu: Who/Where/When/Why/How — đáp án phải trả lời đúng loại thông tin đó.',
      'Câu hỏi Yes/No vẫn thường được trả lời gián tiếp (không bắt đầu bằng Yes/No).',
      'Câu đề nghị/gợi ý (Why don’t we…? / Would you like…?) → đáp án đồng ý/từ chối + lý do.',
      'Không nghe rõ thì chọn câu không lặp lại y nguyên từ trong câu hỏi.',
      'Đáp án đúng thường gián tiếp: chưa biết/chưa quyết, hỏi lại, chuyển sang người khác, hoặc đề xuất lựa chọn thứ ba.',
      'WH-question mà đáp án bắt đầu Yes/No thì gần như loại ngay.',
    ],
    grammar: [
      'WH-questions: Where is the meeting? — In Room 204.',
      'Câu hỏi đuôi, câu hỏi lựa chọn (…or…?) — chọn 1 trong 2, không trả lời Yes.',
      'Đề nghị: Shall we…? / Let’s… / How about + V-ing?',
      'Thì: hỏi quá khứ đáp quá khứ, hỏi tương lai đáp will/be going to.',
    ],
    traps: [
      'Đáp án lặp lại từ khóa trong câu hỏi nhưng không trả lời — bẫy kinh điển.',
      'Âm giống: fifteen/fifty, can/can’t, work/walk.',
      'Trả lời sai loại: hỏi When mà đáp nơi chốn là loại ngay.',
    ],
    checklist: ['Nghe từ hỏi đầu tiên', 'Loại đáp án sai loại thông tin', 'Cảnh giác đáp án lặp từ khóa'],
    example: '“When does the train leave?” — “At 3:30.” đúng loại thời gian. Bẫy: “From platform 2.” (nơi chốn).',
    types: ["WH-questions", "Yes/No + trả lời gián tiếp", "Đề nghị/gợi ý", "Câu trần thuật + phản hồi"],
    vocab: ["How long / How often / How much", "Would you like…? Why don’t we…?", "I’m afraid…, Actually…, Let me check"],
    time: 'Nghe 1 lần; bắt 3 từ đầu câu hỏi, loại đáp án sai loại thông tin ngay.',
  },
  {
    part: 3, icon: '💬', title: 'Part 3 — Hội thoại', meta: '39 câu · 13 đoạn hội thoại',
    goal: 'Nghe hội thoại 2–3 người, trả lời 3 câu mỗi đoạn.',
    tricks: [
      'Đọc trước 3 câu hỏi + đáp án trong lúc giới thiệu: gạch chân từ khóa (who, why, what will… do next).',
      'Câu 1 thường hỏi bối cảnh/nghề nghiệp, câu 2 chi tiết/vấn đề, câu 3 hành động tiếp theo.',
      'Nghe tín hiệu chuyển ý: but, however, actually, unfortunately — đáp án hay nằm sau đó.',
      'Câu “ý người nói là gì khi nói…” → hiểu hàm ý, không chọn nghĩa đen.',
      'Thông tin xuất hiện theo thứ tự câu hỏi; trả lời xong chuyển mắt ngay sang nhóm kế tiếp.',
    ],
    grammar: [
      'Đề xuất/nhờ vả: Could you…? / Why don’t you…? / I’ll + V (hứa làm ngay).',
      'Điều kiện: If we finish early, we can…',
      'So sánh: cheaper than, more convenient, the best option.',
      'Cụm công việc: schedule a meeting, submit a report, run out of, look into.',
    ],
    traps: [
      'Đáp án đúng với đoạn đầu nhưng bị phủ định ở đoạn sau (đổi lịch, hết hàng…).',
      'Nhầm người nói: câu hỏi hỏi người phụ nữ mà lấy ý người đàn ông.',
      'Số liệu/giờ giấc bị đổi giữa chừng — nghe con số cuối cùng.',
    ],
    checklist: ['Đọc trước 3 câu hỏi', 'Đánh dấu who/why/next', 'Nghe but/however để bắt ý chốt'],
    example: '“The meeting was at 2, but it’s been moved to 3.” → đáp án giờ họp là 3, không phải 2.',
    types: ["Bối cảnh/nghề nghiệp", "Vấn đề/chi tiết", "Hành động tiếp theo", "Hàm ý câu nói", "Câu có bảng/hình"],
    vocab: ["schedule, appointment, deadline, refund, available", "run out of, look into, get back to, take care of"],
    time: 'Đọc trước 3 câu hỏi lúc giới thiệu; trả lời xong chuyển mắt sang nhóm kế tiếp.',
  },
  {
    part: 4, icon: '📢', title: 'Part 4 — Bài nói ngắn', meta: '30 câu · 10 bài nói',
    goal: 'Nghe thông báo/quảng cáo/hướng dẫn, trả lời 3 câu mỗi bài.',
    tricks: [
      'Đọc trước câu hỏi như Part 3; xác định loại bài: thông báo, quảng cáo, tin nhắn thoại, hướng dẫn tour.',
      'Câu đầu: mục đích/nơi chốn/người nghe. Câu cuối: việc người nghe cần làm tiếp.',
      'Câu có hình/bảng (graphic): đọc bảng trước, đáp án là ghép thông tin nghe + bảng.',
      'Ghi nhanh số liệu, tên riêng, thời gian khi nghe.',
      'Nghe câu mở đầu để xác định người nói, đối tượng nghe và mục đích; câu hành động tiếp theo thường ở cuối bài.',
    ],
    grammar: [
      'Thông báo: Please note that…, Passengers are reminded to…',
      'Quảng cáo: be known for, offer a discount, for a limited time.',
      'Tương lai/lịch trình: will depart, is scheduled to, starting next Monday.',
      'Yêu cầu lịch sự: be sure to, don’t forget to, make sure you…',
    ],
    traps: [
      'Chi tiết đúng nhưng thuộc đối tượng khác (giá cho thành viên ≠ giá thường).',
      'Bảng giá/giờ: nghe đúng dòng/cột, đừng lấy số đầu tiên nghe thấy.',
      'Mục đích bài nói bị đánh lạc hướng bằng chi tiết phụ.',
    ],
    checklist: ['Đọc trước câu hỏi + bảng nếu có', 'Ghi số liệu/tên riêng', 'Câu cuối = việc cần làm'],
    example: 'Bảng phí đậu xe 1–3 giờ = $5; nghe “parked for two hours” → trả $5, không phải $3.',
    types: ["Thông báo", "Quảng cáo", "Tin nhắn thoại", "Hướng dẫn/tour", "Câu có bảng/hình"],
    vocab: ["passengers, boarding, admission, discount, facility", "please note, be sure to, for more information"],
    time: 'Đọc trước câu hỏi + bảng; ghi nhanh số liệu, tên riêng, giờ giấc.',
  },
  {
    part: 5, icon: '✏️', title: 'Part 5 — Hoàn thành câu', meta: '30 câu · mục tiêu ≤ 20 giây/câu',
    goal: 'Chọn từ/cụm đúng ngữ pháp và nghĩa cho chỗ trống. Part kiếm điểm nhanh nhất phần Đọc.',
    tricks: [
      'Nhìn 4 đáp án trước: cùng gốc từ khác đuôi → hỏi loại từ; khác nghĩa → hỏi từ vựng/collocation.',
      'Xác định chỗ trống cần danh từ/động từ/tính từ/trạng từ theo vị trí trong câu.',
      'Câu dài: tìm chủ ngữ + động từ chính, bỏ cụm giới từ/mệnh đề phụ.',
      'Quá 30 giây chưa ra thì đánh dấu, chọn tạm rồi đi tiếp — để dành thời gian Part 7.',
    ],
    grammar: [
      'Loại từ: tính từ trước danh từ, trạng từ bổ nghĩa động từ/tính từ.',
      'Thì + hòa hợp chủ–vị: each/every + V số ít; since/for + hiện tại hoàn thành.',
      'Bị động: be + V3 khi chủ ngữ chịu tác động (was approved, will be sent).',
      'Giới từ cố định: responsible for, depend on, in charge of, by + thời hạn.',
      'Liên từ: although + mệnh đề, despite + danh từ/V-ing, so that + mệnh đề.',
      'So sánh: more…than, the most…, as…as; đại từ: who/which/that, whose.',
    ],
    traps: [
      'Đáp án đúng nghĩa nhưng sai loại từ (success/successful/successfully).',
      'Chủ ngữ bị ngắt bởi cụm dài khiến chọn sai số ít/số nhiều.',
      'Từ gần nghĩa: raise/rise, lay/lie, affect/effect.',
    ],
    checklist: ['Đáp án cùng gốc? → loại từ', 'Tìm S + V chính', '30 giây/câu, bí thì bỏ qua'],
    example: '“The report was ___ by the manager.” → approved (bị động be + V3), không phải approving.',
    types: ["Loại từ", "Thì/bị động", "Hòa hợp chủ–vị", "Giới từ/collocation", "Liên từ/mệnh đề quan hệ"],
    vocab: ["meet a deadline, submit an application, conduct a survey", "eligible for, responsible for, in accordance with"],
    time: '10–12 phút cho 30 câu, khoảng 20–30 giây/câu; quá 30 giây đánh dấu bỏ qua.',
    deep: [
      '1) Loại từ: 4 đáp án cùng gốc (success/succeed/successful/successfully) thì vị trí quyết định. Sau The/tính từ sở hữu + ___ + of → danh từ; giữa mạo từ và danh từ → tính từ; bổ nghĩa động từ/tính từ → trạng từ. Đuôi danh từ -tion/-ment/-ness/-ity, tính từ -ful/-ous/-ive/-able/-al, trạng từ -ly. Bẫy: representative/objective là danh từ dù đuôi -ive; hard ≠ hardly; friendly/costly là tính từ.',
      '2) Thì: yesterday/last/ago → quá khứ đơn; since/for/so far → hiện tại hoàn thành (Sales have increased since the website launched); by + mốc tương lai → tương lai hoàn thành. Bẫy: sau when/as soon as/once chỉ tương lai dùng hiện tại, không dùng will.',
      '3) Bị động: be + V3 khi chủ ngữ chịu tác động hoặc có by + tác nhân (The report was approved by the manager). Bẫy: arrive/rise/occur/happen không bao giờ bị động; modal + be + V3 (should be sent).',
      '4) Hòa hợp chủ–vị: bỏ cụm giới từ chen giữa (The list of suppliers is updated). each/every/either + V số ít; a number of + V số nhiều, the number of + V số ít; information/equipment không đếm được + V số ít.',
      '5) Giới từ cố định: responsible for, depend on, comply with, eligible for, in charge of, in accordance with. by Friday = hạn chót, until = kéo dài tới; in + tháng/năm, on + ngày, at + giờ.',
      '6) Liên từ vs giới từ: sau trống là mệnh đề S+V → although/because/while; sau là danh từ/V-ing → despite/because of/during (Despite the heavy rain…). Bẫy: despite of là sai; however cần dấu chấm/chấm phẩy.',
      '7) Mệnh đề quan hệ: who người, which vật, whose + danh từ sở hữu, where/when + mệnh đề đầy đủ; sau dấu phẩy không dùng that. Bẫy: the office which we renovated (thiếu tân ngữ) khác the office where we work (mệnh đề đủ).',
      '8) Đại từ: they chủ ngữ, them tân ngữ, their + danh từ, themselves phản thân (submit their expense reports). Bẫy: its ≠ it\'s; another/other/the other.',
      '9) So sánh: than → more…than; the + nhất; as…as; the more…, the more…. Bẫy: more easier thừa, very higher sai (much/far higher), good-better-best.',
      '10) Điều kiện: If + hiện tại → will + V; If + quá khứ → would + V; If + had V3 → would have V3. unless = if not; đảo ngữ Had we known…',
      '11) Modal: modal + V nguyên mẫu. must bắt buộc, should khuyên, may/might khả năng. Bẫy: must not = cấm, don\'t have to = không cần; had better + V (không có to).',
      '12) To V / V-ing: enjoy/avoid/finish/suggest + V-ing; decide/agree/plan/manage + to V; sau giới từ luôn V-ing, kể cả look forward to seeing you. remember/stop + V-ing khác nghĩa + to V; make/let + tân ngữ + V nguyên mẫu.',
      '13) Lượng từ/mạo từ: each/every + danh từ số ít; many/few + số nhiều; much/little + không đếm được. few/little = hầu như không, a few/a little = một ít. information/equipment/furniture/advice không thêm -s.',
      '14) Song song: both…and, either…or, neither…nor, not only…but also; liệt kê cùng dạng (reading, writing, and editing reports).',
      '15) Phân từ -ing/-ed: -ing chủ động gây cảm giác (confusing instructions), -ed chịu tác động (confused staff). interested/interesting, bored/boring.',
    ],
  },
  {
    part: 6, icon: '📄', title: 'Part 6 — Hoàn thành đoạn văn', meta: '16 câu · 4 đoạn văn',
    goal: 'Điền từ/cụm/câu vào đoạn văn (email, thông báo, quảng cáo).',
    tricks: [
      'Đọc lướt cả đoạn trước để nắm mục đích + mạch ý, rồi mới điền từng chỗ.',
      'Câu điền cả câu: đọc câu trước + câu sau chỗ trống, chọn câu nối mạch logic.',
      'Chỗ trống liên từ/trạng từ nối: xét quan hệ nguyên nhân–kết quả–tương phản.',
      'Đại từ (it/they/this) phải khớp danh từ đã nhắc trước đó.',
      'Câu chèn kiểm tra 3 trục: đại từ tham chiếu, từ nối khớp quan hệ, dấu hiệu vị trí (First→Second, In conclusion ở cuối).',
    ],
    grammar: [
      'Từ nối: however, therefore, in addition, as a result, for example.',
      'Thì theo mạch thời gian của đoạn (quá khứ kể chuyện, tương lai kế hoạch).',
      'Mệnh đề quan hệ + rút gọn: employees who…, the form attached.',
      'Cụm cố định văn phong công việc: We are pleased to…, Please do not hesitate to…',
    ],
    traps: [
      'Câu điền đúng ngữ pháp nhưng lạc chủ đề đoạn.',
      'Từ nối ngược logic: however dùng khi ý tương phản, không phải bổ sung.',
      'Đáp án lặp từ trong đoạn nhưng sai collocation.',
    ],
    checklist: ['Đọc lướt cả đoạn', 'Câu điền: xét câu trước/sau', 'Kiểm tra từ nối đúng logic'],
    example: 'Đoạn nói doanh số tăng, chỗ trống sau đó hợp với “As a result, we will hire more staff.”',
    types: ["Loại từ trong ngữ cảnh", "Từ nối logic", "Đại từ thay thế", "Điền cả câu"],
    vocab: ["however, therefore, in addition, as a result", "We are pleased to…, Please do not hesitate to…"],
    time: 'Khoảng 8–10 phút cho 4 đoạn; đọc lướt cả đoạn trước khi điền.',
  },
  {
    part: 7, icon: '📚', title: 'Part 7 — Đọc hiểu', meta: '54 câu · phần dài nhất, quản lý giờ là sống còn',
    goal: 'Đọc email, quảng cáo, bài báo, đoạn đôi/ba và trả lời câu hỏi.',
    tricks: [
      'Đọc câu hỏi trước, gạch từ khóa, rồi quét (scan) bài tìm đúng chỗ — không đọc từng chữ.',
      'Câu chi tiết: đáp án là cách diễn đạt lại (paraphrase), hiếm khi giống y nguyên.',
      'Câu NOT/TRUE: kiểm tra từng đáp án với bài, loại 3 câu có trong bài.',
      'Đoạn đôi/ba: câu cuối thường cần ghép thông tin 2 đoạn (tên, ngày, giá).',
      'Câu “câu này nên đặt ở đâu” ([1][2][3][4]): xét đại từ/từ nối của câu cho sẵn.',
      'Hết giờ: ưu tiên đoạn ngắn (email/thông báo) trước, đoạn dài để sau.',
      'Đặt trần thời gian cho từng bộ đoạn; hết trần thì đoán và chuyển bộ, đừng kẹt một bộ khó.',
      'Bộ đôi/ba: làm câu thuộc 1 văn bản trước, câu ghép thông tin làm sau.',
    ],
    grammar: [
      'Paraphrase hay gặp: purchase = buy, approximately = about, in order to = to.',
      'Câu suy luận: probably, most likely — chọn ý suy ra được, không chọn ý bịa thêm.',
      'Mục đích người viết: to inform / to request / to advertise / to apologize.',
      'Từ vựng theo chủ đề: tuyển dụng, đặt hàng, lịch trình, chính sách công ty.',
    ],
    traps: [
      'Đáp án chứa từ trong bài nhưng sai quan hệ/người/thời gian.',
      'Suy luận quá xa: bài không nói thì không chọn dù nghe hợp lý.',
      'Nhầm thông tin giữa 2 đoạn trong bài đôi/ba.',
    ],
    checklist: ['Câu hỏi trước, scan sau', 'Tìm paraphrase, không tìm y nguyên', 'Đoạn ngắn làm trước'],
    example: 'Bài viết “free of charge” → đáp án đúng diễn đạt “at no cost”, không phải câu chứa chữ “free” sai ngữ cảnh.',
    types: ["Ý chính/mục đích", "Chi tiết", "NOT/TRUE", "Suy luận", "Từ đồng nghĩa", "Ghép đoạn đôi/ba", "Đặt câu vào vị trí"],
    vocab: ["purchase=buy, approximately=about, in order to=to", "applicant, invoice, warranty, registration, policy"],
    time: 'Khoảng 50–55 phút; đoạn ngắn trước, câu hỏi trước rồi quét bài tìm từ khóa.',
  },
];

export default function Tips() {
  const [open, setOpen] = useState<number>(1);
  const tip = TIPS.find(t => t.part === open) ?? TIPS[0];
  return (
    <div>
      <h1>📕 Bí kíp TOEIC</h1>
      <p className="muted">Mẹo, ngữ pháp hay gặp, bẫy thường gặp và checklist cho từng Part. Bấm vào Part để xem kíp của Part đó, đọc xong luyện luôn cho nhớ. Nội dung đối chiếu cấu trúc đề ETS (Listening 100 câu/45 phút, Reading 100 câu/75 phút) và thống kê dạng câu hỏi trong ngân hàng đề của app.</p>
      <div className="btn-row" role="tablist" aria-label="Chọn Part">
        {TIPS.map(t => (
          <button
            key={t.part}
            type="button"
            role="tab"
            aria-selected={open === t.part}
            className={open === t.part ? 'btn btn-sm' : 'btn btn-sm secondary'}
            onClick={() => setOpen(t.part)}
          >
            {t.icon} Part {t.part}
          </button>
        ))}
      </div>
      <div className="card">
        <h2>{tip.title}</h2>
        <p className="muted">{tip.meta}</p>
        <p>{tip.goal}</p>
        <h3>🧩 Dạng câu hay gặp</h3>
        <ul>{tip.types.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <h3>🎯 Mẹo làm bài</h3>
        <ul>{tip.tricks.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <h3>📐 Ngữ pháp / cấu trúc hay gặp</h3>
        <ul>{tip.grammar.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <h3>📚 Từ vựng / cụm hay gặp</h3>
        <ul>{tip.vocab.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <h3>⏱️ Quản lý thời gian</h3>
        <p>{tip.time}</p>
        {tip.deep && (<><h3>🔬 Chuyên đề ngữ pháp đào sâu</h3><ul>{tip.deep.map((x, i) => <li key={i}>{x}</li>)}</ul></>)}
        <h3>⚠️ Bẫy thường gặp</h3>
        <ul>{tip.traps.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <h3>✅ Checklist trước khi làm</h3>
        <ul>{tip.checklist.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <h3>💡 Ví dụ</h3>
        <p>{tip.example}</p>
        <div className="btn-row">
          <Link className="btn" to={`/practice/part/${tip.part}?exam=toeic`}>Luyện Part {tip.part} luôn</Link>
        </div>
      </div>

      <div className="card">
        <h2>🔗 Nguồn tham khảo</h2>
        <p className="muted">Cấu trúc đề đối chiếu nguồn chính thức ETS/IIBC; mẹo và chuyên đề ngữ pháp chỉ giữ ý được ít nhất 2 nguồn độc lập cùng xác nhận. Thống kê tỉ lệ dạng câu của từng trang luyện thi chỉ là tham khảo, không phải số liệu chính thức.</p>
        <ul>
          <li><a href="https://www.ets.org/toeic/about/listening-reading.html" target="_blank" rel="noreferrer">ETS — TOEIC Listening &amp; Reading</a></li>
          <li><a href="https://www.iibc-global.org/toeic/test/lr/about/format.html" target="_blank" rel="noreferrer">IIBC — Cấu trúc bài thi TOEIC L&amp;R</a></li>
          <li><a href="https://izcert.net/en/articles/toeic-tips-common-traps/" target="_blank" rel="noreferrer">IZCert — Bẫy thường gặp 7 Part</a></li>
          <li><a href="https://toeic.ai/listening/improve" target="_blank" rel="noreferrer">TOEIC.ai — Chiến lược Listening</a></li>
          <li><a href="https://toeicmocktests.com/blog/toeic-listening.html" target="_blank" rel="noreferrer">TOEIC Mock Tests — Luyện Listening từng Part</a></li>
          <li><a href="https://onlevelup.com/en/languages/toeic-listening-reading/course/05-reading-part-5-incomplete-sentences/01-grammar-and-vocabulary/" target="_blank" rel="noreferrer">OnLevelUp — Ngữ pháp &amp; từ vựng Part 5</a></li>
          <li><a href="https://blog.oiyo.net/en/academy-toeic-strategy-ch2/" target="_blank" rel="noreferrer">Oiyo — Chiến lược ngữ pháp Part 5 &amp; 6</a></li>
          <li><a href="https://examrift.com/blog/toeic-reading-part6-text-completion/" target="_blank" rel="noreferrer">ExamRift — Part 6 Text Completion</a></li>
          <li><a href="https://www.antonyaddy.com/toeic/study-tips/part7-reading-comprehension" target="_blank" rel="noreferrer">Antony Addy — Part 7 Reading Comprehension</a></li>
        </ul>
      </div>
    </div>
  );
}
