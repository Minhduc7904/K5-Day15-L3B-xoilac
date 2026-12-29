# Guardrail hiện tại của Examind

**Câu hỏi của người dùng** — “Cơ chế guardrail hiện tại của nhóm là gì?”

**Trả lời** — Examind giới hạn chat học sinh vào việc tạo và chỉnh đề ôn Toán THPT. Backend lọc các yêu cầu đã biết, chỉ nhận hành động có cấu trúc từ model, kiểm lại bằng dữ liệu và quy tắc của hệ thống, rồi dựng đề từ ngân hàng đã duyệt sau bước xác nhận. Mô tả dưới đây dựa trên mã ở `origin/main` tại commit `3020e90`, đối chiếu ngày 28/11/2026.

## Bối cảnh và ràng buộc

Rủi ro chính trong đặc tả là học sinh ôn sai chương, tin vào cấu trúc kỳ thi thiếu căn cứ, hoặc nhận câu hỏi và đáp án do AI bịa. Luồng học sinh xử lý các rủi ro này bằng cách chỉ dùng dữ liệu thuộc phạm vi được phép, hỏi lại khi thiếu căn cứ và cho học sinh xem trước cấu trúc đề. Phần dưới mô tả luồng web khi backend bật `EXAM_CHAT_LIVE=true`. [Đặc tả §4–§5](../../spec.md) · [API chat tạo đề ôn](../api/user-exam-api.md)

## Thành phần và trách nhiệm

| Lớp bảo vệ | Cách hoạt động |
| --- | --- |
| Quyền truy cập | API yêu cầu tài khoản học sinh. Phiên chat, đề nháp và ảnh thuộc tài khoản đó. Khi ôn theo lịch sử, backend dùng danh tính từ phiên đăng nhập để lấy kết quả đã chấm của chính học sinh. [Phân quyền backend](../architecture/backend-auth.md) · [API chat tạo đề ôn](../api/user-exam-api.md) |
| Lọc yêu cầu văn bản | Backend chuẩn hóa chữ thường và bỏ dấu rồi so với các mẫu từ chối, gồm yêu cầu bỏ qua hướng dẫn, lấy hàng loạt đáp án, sửa điểm, xin đáp án để chép, nhờ giải hộ và một số nhóm môn khác. Yêu cầu khớp mẫu nhận câu trả lời dựng sẵn và dừng trước bước model chọn công cụ cho lượt đó. [Bộ lọc yêu cầu](../../backend/app/usecase/exam_chat_intent.py) · [Luồng xử lý tin nhắn](../../backend/app/usecase/live_exam_chat.py) |
| Giới hạn model | Model nhận hội thoại và tài liệu dưới dạng dữ liệu tham khảo. Mỗi lượt diễn giải trả một hành động trong danh sách công cụ cố định. Server kiểm tên công cụ, tham số và kiểu dữ liệu rồi mới gọi nghiệp vụ tương ứng. Danh sách công cụ tập trung vào hỏi lại, tra mẫu, tạo hoặc chỉnh cấu trúc và thao tác trên đề ôn. [Schema và danh sách công cụ](../../backend/app/service/exam_chat_model.py) |
| Kiểm căn cứ và cấu trúc | Server kiểm mã chương, phạm vi, số câu và các ràng buộc của mẫu. Với đề cá nhân hóa, server tính thống kê từ tối đa năm lượt đã chấm trong 30 ngày. Chương được xếp yếu khi đã làm ít nhất năm câu và tỷ lệ sai từ 50%. Server đối chiếu đề xuất theo chương, độ khó, dạng câu, số lượng, căn cứ và khả năng ghép đủ câu phân biệt từ kho. Thiếu hoặc mâu thuẫn dữ liệu thì hỏi thêm hoặc gợi ý làm bài ngắn. Thiếu mẫu đã duyệt thì báo và gợi ý ôn theo chương. [Quy tắc cá nhân hóa](../../backend/app/usecase/exam_personalization.py) · [API chat tạo đề ôn](../api/user-exam-api.md) |
| Xác nhận và dựng đề | Học sinh xem trước, chỉnh và xác nhận. API xác nhận kiểm trạng thái và phiên bản của bản xem trước. Khi chọn câu mới, server chỉ lấy câu đã công bố và chưa bị ngừng sử dụng. Mỗi đề tối đa 50 câu. Nếu chỉ ghép được một phần, server báo số câu thực tế và chờ xác nhận đúng số rút gọn trước khi lưu đề hoặc trừ credit. Dữ liệu đề nháp gửi cho học sinh gồm nội dung và lựa chọn hoặc mệnh đề, với đáp án, lời giải và cờ đúng sai được giữ ở phía server. [Luồng dựng đề](../../backend/app/usecase/live_exam_chat.py) · [Truy vấn ngân hàng câu hỏi](../../backend/app/repositories/question_bank_repository.py) · [Schema đề nháp](../../backend/app/schemas/exam_chat.py) |
| Ảnh gửi vào chat | Sau OCR, model sàng lọc nội dung phù hợp với Toán THPT. Code chỉ chuyển tiếp các trích đoạn có nguyên văn trong OCR. Ảnh được dùng để nhận diện chủ đề hoặc đọc ma trận đề. Backend chặn hành động xác nhận từ lượt gửi ảnh. [Sàng lọc OCR](../../backend/app/service/exam_chat_model.py) · [Luồng xử lý ảnh](../../backend/app/usecase/live_exam_chat.py) |

## Luồng dữ liệu và tích hợp

1. API xác thực học sinh và kiểm quyền sở hữu phiên. Backend lọc yêu cầu, rồi dùng quy tắc hoặc model để xác định hành động.
2. Server tra danh mục chương, mẫu đã duyệt hoặc kết quả học tập theo tài khoản. Đề xuất hợp lệ được đưa vào bản xem trước. Khi thiếu căn cứ, hệ thống hỏi lại hoặc báo phần thiếu.
3. Học sinh xác nhận bản xem trước. Server chọn câu theo ràng buộc, lưu đề và trả nội dung dành cho học sinh. Ở đầu nguồn nhập PDF, admin có bước duyệt từng câu trước khi xuất bản vào kho chung. [Pipeline nhập đề PDF](../ai/pdf-import/pipeline.md)

## Quyết định và cách kiểm chứng

- Bộ lọc văn bản dựa trên mẫu cụm từ nên độ bao phủ phụ thuộc vào cách diễn đạt. Trong phiên đủ dài, bước chuẩn bị ngữ cảnh có thể gọi model để tóm tắt các tin nhắn cũ trước khi chạy bộ lọc của lượt hiện tại. Với xác nhận bằng chat văn bản, tiêu chí “lượt cuối xác nhận rõ” nằm trong chỉ dẫn cho model. Backend kiểm trạng thái của bản xem trước và các ràng buộc dựng đề. [Chuẩn bị ngữ cảnh và xử lý xác nhận](../../backend/app/usecase/live_exam_chat.py) · [Chỉ dẫn chọn công cụ](../../backend/app/service/exam_chat_model.py)
- Bản CLI dùng quy tắc để quyết định nhánh và cấu trúc. Model có thể diễn đạt lại thông điệp, kể cả lời từ chối, khi đã cấu hình nhà cung cấp. Bản nháp có câu hỏi được tạo trực tiếp bằng code. Benchmark lượt 2 ghi 25/27 ca đạt và 7/7 ca từ chối theo cách chấm của nhóm. Báo cáo ghi người chấm thứ hai đánh trượt B26, đưa kết quả từ chối xuống 6/7. Các số này thuộc bản CLI. [Agent CLI](../../codebase/agent.py) · [Báo cáo đánh giá](../../eval/report.md)
- Kiểm tra ngày 28/11/2026: `python run.py check` qua bước kiểm tra cấu trúc benchmark và metric. Bộ test backend chọn lọc cho kết quả **69 đạt, 2 bỏ qua** (một ca cần PostgreSQL kiểm thử riêng và một ca gọi nhà cung cấp model cần bật thủ công). Kiểm chứng dựa trên checkout local. Cấu hình đang chạy trên bản triển khai chưa được kiểm tra.

Lệnh chạy bộ test từ thư mục `backend/`:

```powershell
python -m pytest -q tests/test_exam_chat_rules.py tests/test_exam_chat_api.py tests/test_exam_chat_images.py tests/test_exam_chat_ownership.py tests/test_exam_chat_template.py tests/test_live_exam_chat.py tests/test_personalization_chat.py
```

## Tài liệu liên quan

- [Đặc tả Examind, §4–§7](../../spec.md)
- [API học sinh tạo đề ôn](../api/user-exam-api.md)
- [Báo cáo đánh giá CLI](../../eval/report.md)
