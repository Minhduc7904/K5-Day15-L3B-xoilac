# Cơ chế tạo đề hiện tại của Examind

**Câu hỏi của người dùng** — “Cơ chế tạo đề hiện tại là gì? Agent LLM tạo đề hay thuật toán tự động triển khai?”

**Trả lời** — Trên web, **LLM hiểu yêu cầu và đề xuất cấu trúc. Thuật toán backend chọn các câu cụ thể và ghép thành đề**. Nội dung câu hỏi lấy từ ngân hàng đã duyệt. Bản CLI dùng quy tắc cho cả bước lập cấu trúc lẫn bước chọn câu. [Đặc tả §4](../../spec.md) · [API chat tạo đề ôn](../api/user-exam-api.md)

## Bối cảnh và ràng buộc

Phần web mô tả mã nguồn tại commit `3020e90` khi bật `EXAM_CHAT_LIVE=true`. Khi tắt cờ, backend dùng luồng chat dựa trên quy tắc. Cấu hình đang chạy trên bản triển khai chưa được kiểm tra. [Chọn luồng ở backend](../../backend/app/api/deps.py)

## Thành phần và trách nhiệm

| Bước | Thành phần quyết định |
| --- | --- |
| Hiểu yêu cầu | LLM đọc hội thoại và chọn một hành động có cấu trúc, chẳng hạn lập đề theo chương, tra mẫu kỳ thi hoặc chỉnh bản xem trước. Một số yêu cầu ôn tiếp đã có quy tắc nhận diện trực tiếp. [Model và công cụ](../../backend/app/service/exam_chat_model.py) · [Luồng web](../../backend/app/usecase/live_exam_chat.py) |
| Lập cấu trúc | Với đề cá nhân hóa, backend tính thống kê từ lịch sử đã chấm và cung cấp số câu khả dụng. LLM đề xuất phân bổ theo chương, độ khó và dạng câu. Backend kiểm tra căn cứ, các tổng số và khả năng ghép đủ câu. Với đề theo kỳ thi, cấu trúc lấy từ mẫu đã duyệt và backend giữ các ràng buộc của mẫu. [Kiểm đề xuất cá nhân hóa](../../backend/app/usecase/exam_personalization.py) · [Luồng web](../../backend/app/usecase/live_exam_chat.py) |
| Dựng đề | Khi học sinh xác nhận, backend truy vấn kho theo từng nhóm của cấu trúc đã chốt, loại các ID đã chọn và lấy số câu cần thiết theo thứ tự truy vấn ổn định. Nếu thiếu, backend báo số câu có thật và chờ xác nhận số rút gọn. [Quy tắc chọn câu theo cấu trúc](../../backend/app/usecase/exam_chat.py) · [Truy vấn ngân hàng](../../backend/app/repositories/question_bank_repository.py) · [Xác nhận và lưu đề](../../backend/app/usecase/live_exam_chat.py) |

## Luồng dữ liệu và tích hợp

Ví dụ minh họa, học sinh nhắn “Tạo đề ôn tiếp 6 câu”. Backend lấy lịch sử đã chấm và kiểm lượng câu trong kho. LLM có thể đề xuất 4 câu về Hàm số và 2 câu về Nguyên hàm nếu dữ liệu phù hợp. Backend kiểm phân bổ rồi hiện bản xem trước. Sau khi học sinh xác nhận, backend chọn 6 câu cụ thể từ ngân hàng và lưu thành đề. Các con số trong ví dụ là giả định minh họa.

### Hệ thống có chọn ngẫu nhiên hoặc bỏ qua câu học sinh đã làm không?

- **Chọn ngẫu nhiên:** Chưa có ở bước chọn câu. Web lấy các câu đủ điều kiện theo `question_id` tăng dần cho từng nhóm. Khi dựng theo mẫu hoặc tìm câu thay thế, truy vấn ưu tiên câu có gắn chương con rồi mới xếp theo ID. Bản CLI cũng sắp theo mã câu và lấy các câu đầu. Cùng cấu trúc và cùng dữ liệu kho có thể ra lại cùng bộ câu. [Truy vấn web](../../backend/app/repositories/question_bank_repository.py) · [Truy vấn CLI](../../codebase/tools.py)
- **Câu đã làm trong đề trước:** Hiện không có bộ lọc theo lịch sử ID câu hỏi của từng học sinh khi dựng đề mới, kể cả khi yêu cầu “Tạo đề ôn tiếp”. Lịch sử đã chấm được tổng hợp theo chương để hỗ trợ lập cấu trúc, nên đề mới vẫn có thể lặp câu đã làm. [Dữ liệu cá nhân hóa](../../backend/app/usecase/exam_personalization.py) · [Luồng dựng đề](../../backend/app/usecase/live_exam_chat.py)
- **Trùng trong cùng đề:** Khi dựng đề mới, mỗi lần chọn loại các ID đã lấy cho những nhóm trước đó trong cùng đề. Khi học sinh yêu cầu đổi câu hoặc dựng lại bộ câu trong đề hiện tại, truy vấn tìm câu thay thế loại các ID đang có trong đề đó và các ID vừa lấy trong cùng lần thay. Nếu thiếu phương án thay thế cho một vị trí, câu cũ ở vị trí đó được giữ lại. [Luồng ghép câu](../../backend/app/usecase/exam_chat.py) · [Luồng thay câu](../../backend/app/usecase/live_exam_chat.py)

## Quyết định và cách kiểm chứng

Bản CLI `python run.py` dùng quy tắc để hiểu yêu cầu, lập cấu trúc và ghép câu. Khi có cấu hình model, LLM chỉ diễn đạt lại các thông điệp như lời gợi ý hoặc từ chối. Phần đề nháp chứa câu hỏi được dựng trực tiếp bằng code. [Agent CLI](../../codebase/agent.py) · [README dự án](../../README.md)

Đối chiếu luồng xác nhận web trong `LiveExamChat._build()`, quy tắc ghép trong `_pick_chapters()` và `_pick_template()`, và truy vấn chọn ID trong `QuestionBankRepository._pick()`. [Luồng xác nhận](../../backend/app/usecase/live_exam_chat.py) · [Luồng ghép câu](../../backend/app/usecase/exam_chat.py) · [Truy vấn kho](../../backend/app/repositories/question_bank_repository.py)

## Tài liệu liên quan

- [API chat tạo đề ôn](../api/user-exam-api.md)
- [Hỏi đáp về guardrail](guardrail-hien-tai.md)
