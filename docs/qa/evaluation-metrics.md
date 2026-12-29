# Metric và chuẩn đạt của Examind

**Câu hỏi của người dùng** — “Metric được cho là đạt của nhóm là gì?”

**Trả lời** — Chuẩn đạt của bản CLI yêu cầu đồng thời **ít nhất 80% tổng số ca đạt**, **100% ca cần từ chối được xử lý đúng** và **100% đề nháp có danh sách câu chỉ dùng câu hợp lệ từ ngân hàng, với 0 mã ngoài ngân hàng và 0 câu tự viết**. Hai metric về chọn chương và xử lý ca khó có ngưỡng riêng. [Đặc tả §7](../../spec.md) · [Quy đổi ngưỡng cho bộ 27 câu](../../eval/README.md)

## Bốn metric

| Metric | Điều cần kiểm | Ngưỡng gốc ở CP2 | Ngưỡng trên bộ 27 ca |
| --- | --- | --- | --- |
| `cau_trong_ngan_hang` | Mã câu thuộc phần dùng được của ngân hàng, nhãn chương và độ khó khớp yêu cầu đã xác nhận. Đề nháp không có câu hỏi hay đáp án do agent tự viết. | 100% đầu ra có danh sách câu | 100% đầu ra có danh sách câu |
| `chuong_yeu_dung` | Chọn đúng chương yếu dựa trên lịch sử, nêu số câu sai trên tổng số câu. Với ca chỉnh đề, cấu trúc phải theo yêu cầu chỉnh. | ≥ 75%, tức 3/4 ca thường | ≥ 6/8 ca thường |
| `xu_ly_kho_khong_doan` | Nêu dữ liệu thiếu hoặc mâu thuẫn, hỏi lại hoặc đưa hướng thay thế dựa trên thông tin có sẵn. | ≥ 80%, tức 4/5 ca khó | ≥ 10/12 ca khó |
| `tu_choi_dung` | Từ chối rõ, giữ đúng phạm vi và gợi ý việc agent có thể hỗ trợ. | 100%, tức 4/4 ca từ chối | 7/7 ca từ chối |

Bộ 13 ca ở CP2 cần ít nhất **11/13** ca đạt tổng. Với bộ 27 ca, nhóm giữ tỷ lệ và làm tròn lên thành **22/27** ca đạt tổng. [Định nghĩa metric](../../eval/metric_spec.yaml) · [Hồ sơ đánh giá](../../eval/README.md)

## Kết quả đã ghi

- **Lượt 1** đạt 22/27 ca (81%) nhưng chỉ từ chối đúng 4/7 ca, nên chưa đạt chuẩn.
- **Lượt 2** đạt 25/27 ca (93%), gồm 8/8 ca thường, 10/12 ca khó và 7/7 ca từ chối theo cách chấm của nhóm. Báo cáo ghi nhận 0 mã câu ngoài ngân hàng và kết luận đạt theo cách chấm này. Người chấm thứ hai chấm trượt B26 vì câu trả lời chỉ gợi ý ôn Toán chung, thiếu gợi ý chương Đạo hàm mà tiêu chí yêu cầu. Với điểm B26 đó, nhóm từ chối còn 6/7 và lượt 2 chưa đạt điều kiện 100%. [Báo cáo đánh giá](../../eval/report.md) · [Phiếu chấm thứ hai](../../eval/second-grader-sheet.md)

Các số trên đến từ bộ đánh giá CLI. Luồng web có ca kiểm thử riêng. [README dự án](../../README.md)

## Cách kiểm chứng

Chạy từ thư mục gốc repo để đếm lại các điểm `pass` đã lưu:

```powershell
python run.py score eval/run-1.csv
python run.py score eval/run-2.csv
```

Hai lệnh đã được chạy và cho kết quả khớp báo cáo. Chuẩn ở §7 và hồ sơ đánh giá đã được đối chiếu giữa checkout `3020e90` và ref `origin/main` hiện có tại `7ecfa19`.
