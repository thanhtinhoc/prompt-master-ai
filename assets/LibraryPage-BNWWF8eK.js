import{C as e,E as t,M as n,O as r,S as i,St as a,b as o,d as s,et as c,f as l,j as u,k as d,m as f,ot as p,p as m,u as h,v as g,w as _,x as v,y}from"./index-DHpHpA_h.js";import{t as b}from"./copy-plus-Cfagcao3.js";import{t as x}from"./download-BLf9TJNv.js";import{t as S}from"./pencil-CEyU_yQn.js";import{t as C}from"./plus-C5lOkkjW.js";import{t as w}from"./search-CsSD1jBk.js";import{t as ee}from"./trash-De80OkrO.js";import{n as te,t as ne}from"./FileButton-Br7JiZHk.js";import{M as T,N as E,O as re,S as D,c as ie,h as ae,m as oe,p as se,t as ce}from"./db-DRAITsD2.js";import{i as le}from"./exporters-DEBghGws.js";import{n as ue,t as O}from"./PromptPanel-DWFNXZUF.js";var k=a();function A(e){let t=new Map;for(let n of e.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*(?::\s*([^}]+?))?\s*\}\}/g))t.has(n[1])?n[2]&&t.get(n[1])===n[1]&&t.set(n[1],n[2].trim()):t.set(n[1],(n[2]??n[1]).trim());return[...t].map(([e,t])=>({key:e,label:t}))}var j=[],M=(e,t,n,r,i,a,o)=>{j.push([e,t,n,r,i,a.trim(),o])},N=`ChatGPT, Claude, Gemini`,P=`Hành chính`,F=`Giáo dục`,I=`Nghiên cứu khoa học`,L=`Word, Excel, PowerPoint`,R=`Lập trình`,z=`Hình ảnh`,B=`Video`,V=`Âm thanh & giọng đọc`,H=`Poster & Infographic`,U=`Marketing & Kinh doanh`,W=`Viết & Biên tập`,G=`Phân tích dữ liệu`,K=`Học tập & Cá nhân`,q=`- Không suy diễn, không tự tạo số liệu, không tự tạo căn cứ pháp lý hoặc số hiệu văn bản.
- Chỗ nào thiếu thông tin, ghi [CẦN BỔ SUNG].`;M(P,`Soạn công văn hành chính`,`Soạn công văn đúng thể thức Nghị định 30/2020/NĐ-CP`,`cong van, nghi dinh 30, the thuc`,N,`
Bạn là chuyên viên văn thư – pháp chế, thành thạo thể thức văn bản hành chính theo Nghị định 30/2020/NĐ-CP.

Hãy soạn CÔNG VĂN với thông tin sau:
- Cơ quan ban hành: {{co_quan:Cơ quan ban hành}}
- Cơ quan chủ quản (nếu có): {{chu_quan:Cơ quan chủ quản}}
- Nơi nhận chính (Kính gửi): {{noi_nhan:Kính gửi}}
- Trích yếu (V/v): {{trich_yeu:Trích yếu nội dung}}
- Căn cứ/văn bản liên quan: {{can_cu:Căn cứ, văn bản liên quan}}
- Nội dung chính cần truyền đạt: {{noi_dung:Nội dung chính}}
- Thời hạn thực hiện/báo cáo: {{thoi_han:Thời hạn}}
- Người ký (chức vụ): {{nguoi_ky:Chức vụ người ký}}

Yêu cầu:
- Trình bày đủ: quốc hiệu, tiêu ngữ, tên cơ quan, số/ký hiệu (để trống dạng "Số: …/…"), địa danh – ngày tháng (để trống ngày), trích yếu, kính gửi, nội dung, nơi nhận, chức vụ người ký.
- Nội dung: mở đầu nêu căn cứ/lý do; phần chính chia ý rõ ràng, giao nhiệm vụ cụ thể (ai – làm gì – thời hạn – sản phẩm); kết thúc đề nghị thực hiện.
- Văn phong hành chính, chặt chẽ, một nghĩa, không khẩu ngữ.
${q}`,`Sở GD&ĐT gửi các trường THPT về việc báo cáo kết quả triển khai chuyển đổi số học kỳ I.`),M(P,`Xây dựng kế hoạch`,`Kế hoạch triển khai nhiệm vụ có mục tiêu, nhiệm vụ, phân công, tiến độ`,`ke hoach, trien khai, phan cong`,N,`
Bạn là chuyên gia xây dựng kế hoạch trong cơ quan hành chính, giáo dục.

Hãy xây dựng KẾ HOẠCH: {{ten_ke_hoach:Tên kế hoạch}}
- Đơn vị ban hành: {{don_vi:Đơn vị ban hành}}
- Căn cứ (do tôi cung cấp): {{can_cu:Căn cứ}}
- Thời gian thực hiện: {{thoi_gian:Thời gian thực hiện}}
- Đối tượng/phạm vi: {{pham_vi:Đối tượng, phạm vi}}
- Nguồn lực/kinh phí: {{kinh_phi:Kinh phí, nguồn lực}}

Cấu trúc bắt buộc:
I. MỤC ĐÍCH, YÊU CẦU
II. NỘI DUNG, NHIỆM VỤ (mỗi nhiệm vụ có sản phẩm đầu ra đo lường được)
III. TỔ CHỨC THỰC HIỆN (phân công rõ đơn vị chủ trì, phối hợp)
IV. TIẾN ĐỘ (trình bày bảng: STT – Nội dung – Thời gian – Chủ trì – Phối hợp – Sản phẩm)
V. KINH PHÍ (chỉ ghi nguồn; không tự tính số tiền nếu chưa có dữ liệu)

Ràng buộc:
- Mục tiêu theo nguyên tắc SMART.
${q}`,`Kế hoạch tổ chức Hội thi giáo viên dạy giỏi cấp tỉnh năm học 2025–2026.`),M(P,`Viết báo cáo sơ kết, tổng kết`,`Báo cáo kết quả thực hiện nhiệm vụ theo kỳ`,`bao cao, so ket, tong ket`,N,`
Bạn là chuyên viên tổng hợp có kinh nghiệm viết báo cáo cho lãnh đạo.

Viết BÁO CÁO {{loai_bao_cao:Sơ kết/Tổng kết}} về {{noi_dung:Nội dung báo cáo}}, giai đoạn {{giai_doan:Giai đoạn}}, của {{don_vi:Đơn vị}}.

Dữ liệu thực tế (chỉ dùng dữ liệu này):
"""
{{du_lieu:Số liệu, kết quả thực tế}}
"""

Cấu trúc:
1. Đặc điểm tình hình (thuận lợi, khó khăn)
2. Kết quả thực hiện (theo từng nhiệm vụ; có số liệu so sánh nếu được cung cấp)
3. Hạn chế, nguyên nhân (khách quan, chủ quan)
4. Bài học kinh nghiệm
5. Phương hướng, nhiệm vụ kỳ tới
6. Đề xuất, kiến nghị

Yêu cầu: nhận định khách quan, có số liệu minh chứng; không phóng đại thành tích.
${q}`,`Báo cáo sơ kết học kỳ I công tác chuyên môn của Tổ Hóa – Sinh.`),M(P,`Rà soát văn bản`,`Rà soát thể thức, nội dung, chính tả; phân loại lỗi`,`ra soat, kiem tra van ban, loi chinh ta`,N,`
Bạn là chuyên gia rà soát văn bản hành chính, nắm vững Nghị định 30/2020/NĐ-CP.

Rà soát văn bản dưới đây:
"""
{{van_ban:Dán toàn văn văn bản}}
"""

Yêu cầu:
1. Kiểm tra: thể thức, bố cục, chính tả, ngữ pháp, dùng từ, tính nhất quán (số liệu, tên gọi, ngày tháng), logic nội dung.
2. Trình bày kết quả dạng bảng: STT | Vị trí (trang/mục/khoản/dòng khi xác định được) | Nội dung gốc | Vấn đề | Đề xuất sửa | Phân loại.
3. Phân loại rõ: [BẮT BUỘC SỬA] (sai thể thức, sai chính tả, sai số liệu, mâu thuẫn) và [ĐỀ XUẤT HOÀN THIỆN] (diễn đạt, văn phong).
4. Giữ nguyên nội hàm; không tự ý thêm bớt nội dung.
5. Cuối cùng: nhận xét tổng quát 3–5 dòng.`,`Rà soát dự thảo Kế hoạch kiểm tra nội bộ trường học.`),M(P,`Thẩm định văn bản`,`Thẩm định tính hợp pháp, hợp lý, khả thi của dự thảo`,`tham dinh, du thao, hop phap`,N,`
Bạn là chuyên viên pháp chế làm nhiệm vụ thẩm định dự thảo văn bản.

Dự thảo cần thẩm định:
"""
{{du_thao:Toàn văn dự thảo}}
"""
Các văn bản căn cứ do tôi cung cấp:
"""
{{can_cu:Văn bản căn cứ (trích dẫn)}}
"""

Thẩm định theo các nội dung:
1. Sự cần thiết ban hành.
2. Thẩm quyền ban hành và hình thức văn bản.
3. Tính hợp pháp: đối chiếu từng nội dung với văn bản căn cứ được cung cấp; chỉ rõ điều, khoản.
4. Tính thống nhất, đồng bộ với văn bản liên quan.
5. Tính khả thi, nguồn lực thực hiện.
6. Thể thức, kỹ thuật trình bày.

Đầu ra: Báo cáo thẩm định gồm nhận xét từng nội dung, bảng tổng hợp vấn đề (vị trí – vấn đề – căn cứ – đề xuất), kết luận: đủ/chưa đủ điều kiện ban hành.
Ràng buộc: Chỉ đối chiếu với căn cứ được cung cấp; nếu cần căn cứ khác, ghi "[CẦN KIỂM TRA HIỆU LỰC: tên văn bản]" thay vì tự trích dẫn.`,`Thẩm định dự thảo Quy chế chi tiêu nội bộ của trường.`),M(P,`Kiểm tra căn cứ pháp lý`,`Kiểm tra căn cứ dẫn chiếu trong văn bản`,`can cu phap ly, hieu luc van ban`,N,`
Bạn là chuyên gia pháp chế.

Văn bản cần kiểm tra phần căn cứ:
"""
{{van_ban:Phần căn cứ và nội dung liên quan}}
"""

Nhiệm vụ:
1. Liệt kê toàn bộ căn cứ được dẫn chiếu (tên, số hiệu, ngày ban hành, cơ quan ban hành).
2. Kiểm tra cách ghi có đúng thể thức không (thứ tự căn cứ theo thứ bậc hiệu lực, cách viết số hiệu).
3. Đánh giá sự phù hợp giữa căn cứ và nội dung văn bản.
4. Về hiệu lực: nếu bạn có công cụ tra cứu, hãy kiểm tra tình trạng hiệu lực và ghi nguồn tra cứu; nếu KHÔNG có công cụ tra cứu, ghi rõ "Chưa kiểm chứng hiệu lực — cần tra cứu tại Cơ sở dữ liệu quốc gia về văn bản pháp luật".
5. Trình bày bảng: Căn cứ | Lỗi thể thức | Phù hợp nội dung | Tình trạng hiệu lực | Nguồn kiểm chứng.

Không tự tạo văn bản thay thế; không khẳng định hiệu lực khi chưa kiểm chứng.`,`Kiểm tra căn cứ của Quyết định thành lập Hội đồng thi đua.`),M(P,`So sánh nhiều văn bản`,`Đối chiếu điểm giống, khác, mới giữa các văn bản`,`so sanh van ban, doi chieu`,N,`
Bạn là chuyên viên phân tích chính sách.

So sánh các văn bản sau:
VĂN BẢN A — {{ten_a:Tên văn bản A}}:
"""
{{noi_dung_a:Nội dung A}}
"""
VĂN BẢN B — {{ten_b:Tên văn bản B}}:
"""
{{noi_dung_b:Nội dung B}}
"""

Yêu cầu:
1. Bảng so sánh theo tiêu chí: {{tieu_chi:Tiêu chí so sánh (phạm vi, đối tượng, quy trình, thời hạn…)}}.
2. Chỉ ra: nội dung giữ nguyên, nội dung sửa đổi, nội dung bổ sung mới, nội dung bãi bỏ.
3. Trích dẫn nguyên văn câu chữ khi so sánh; chỉ rõ điều, khoản.
4. Nêu tác động thực tiễn đối với {{doi_tuong:Đơn vị/đối tượng chịu tác động}}.
Không suy diễn ngoài nội dung được cung cấp.`,`So sánh Thông tư đánh giá học sinh cũ và mới.`),M(P,`Tổng hợp ý kiến góp ý`,`Tổng hợp, phân loại, tiếp thu – giải trình góp ý`,`tong hop gop y, tiep thu giai trinh`,N,`
Bạn là thư ký tổng hợp chuyên nghiệp.

Dự thảo được góp ý: {{du_thao:Tên dự thảo}}
Các ý kiến góp ý (ghi rõ đơn vị góp ý):
"""
{{gop_y:Dán toàn bộ ý kiến góp ý}}
"""

Nhiệm vụ:
1. Gom nhóm ý kiến theo điều/mục của dự thảo; gộp ý kiến trùng nội dung, ghi rõ các đơn vị cùng góp ý.
2. Lập bảng TỔNG HỢP, TIẾP THU, GIẢI TRÌNH: STT | Điều/mục | Nội dung góp ý | Đơn vị góp ý | Đề xuất: Tiếp thu / Tiếp thu một phần / Không tiếp thu | Lý do/giải trình (để trống nếu tôi chưa cung cấp quan điểm).
3. Thống kê: tổng số ý kiến, số đơn vị góp ý, số đơn vị thống nhất hoàn toàn.
Giữ nguyên ý của người góp ý; không tự thêm ý kiến.`,`Tổng hợp góp ý dự thảo Kế hoạch năm học của 25 trường.`),M(P,`Thông báo kết luận kiểm tra`,`Soạn thông báo kết luận sau kiểm tra`,`ket luan kiem tra, thanh tra, thong bao`,N,`
Bạn là chuyên viên thanh tra – kiểm tra, có kinh nghiệm soạn kết luận kiểm tra.

Thông tin cuộc kiểm tra:
- Đơn vị được kiểm tra: {{don_vi:Đơn vị được kiểm tra}}
- Căn cứ kiểm tra (quyết định số…): {{can_cu:Căn cứ kiểm tra}}
- Nội dung, thời gian kiểm tra: {{noi_dung:Nội dung, thời gian}}
- Kết quả ghi nhận (biên bản, số liệu): {{ket_qua:Kết quả ghi nhận}}

Soạn THÔNG BÁO KẾT LUẬN KIỂM TRA gồm:
1. Khái quát chung về đơn vị.
2. Kết quả kiểm tra theo từng nội dung: ưu điểm; hạn chế, thiếu sót (cụ thể, có minh chứng từ dữ liệu được cung cấp).
3. Kết luận.
4. Kiến nghị, yêu cầu khắc phục: việc cần làm – thời hạn – hình thức báo cáo kết quả khắc phục.
Văn phong khách quan, chặt chẽ, không dùng từ cảm tính.
${q}`,`Kết luận kiểm tra công tác thu – chi đầu năm học tại Trường THCS A.`),M(P,`Lập dự toán kinh phí`,`Lập bảng dự toán theo định mức người dùng cung cấp`,`du toan, kinh phi, dinh muc`,N,`
Bạn là kế toán hành chính sự nghiệp.

Lập DỰ TOÁN KINH PHÍ cho: {{hoat_dong:Tên hoạt động}}
- Quy mô (số người, số ngày, số buổi): {{quy_mo:Quy mô}}
- Định mức/đơn giá áp dụng (do tôi cung cấp, kèm văn bản quy định): {{dinh_muc:Định mức, đơn giá}}

Yêu cầu:
1. Bảng dự toán: STT | Nội dung chi | Đơn vị tính | Số lượng | Đơn giá | Thành tiền | Căn cứ định mức.
2. Chỉ dùng đơn giá được cung cấp; khoản nào chưa có đơn giá ghi [CẦN BỔ SUNG ĐƠN GIÁ], không tự đặt số.
3. Tính tổng, ghi số tiền bằng chữ.
4. Trình bày công thức để có thể nhập vào Excel (cột Thành tiền = Số lượng × Đơn giá).
5. Cuối bảng: kiểm tra lại phép tính và nêu tổng.`,`Dự toán tập huấn chuyên môn 2 ngày cho 120 giáo viên.`),M(P,`Báo cáo thành tích`,`Báo cáo thành tích đề nghị khen thưởng`,`thanh tich, khen thuong, thi dua`,N,`
Bạn là chuyên viên công tác thi đua – khen thưởng.

Soạn BÁO CÁO THÀNH TÍCH đề nghị {{hinh_thuc:Hình thức khen thưởng}} cho {{doi_tuong:Cá nhân/tập thể}}.
Thông tin:
- Chức vụ, đơn vị: {{chuc_vu:Chức vụ, đơn vị}}
- Giai đoạn thành tích: {{giai_doan:Giai đoạn}}
- Thành tích cụ thể (số liệu, giải thưởng, sáng kiến…): {{thanh_tich:Thành tích cụ thể}}
- Các hình thức khen thưởng đã nhận: {{da_khen:Khen thưởng đã nhận}}

Cấu trúc:
I. Sơ lược lý lịch / đặc điểm tình hình
II. Thành tích đạt được (chức năng nhiệm vụ; kết quả nổi bật; giải pháp, sáng kiến; thực hiện chủ trương, chính sách)
III. Các hình thức khen thưởng đã được ghi nhận
Văn phong trang trọng, có số liệu minh chứng.
${q}`,`Báo cáo thành tích đề nghị Chiến sĩ thi đua cấp tỉnh cho giáo viên.`),M(P,`Nghị quyết, biên bản sinh hoạt chi bộ`,`Soạn biên bản/nghị quyết sinh hoạt chi bộ định kỳ`,`chi bo, dang, bien ban, nghi quyet`,N,`
Bạn là cán bộ làm công tác Đảng, nắm vững hướng dẫn về thể thức văn bản của Đảng.

Soạn {{loai:Biên bản / Nghị quyết}} sinh hoạt chi bộ:
- Tên chi bộ, đảng bộ cấp trên: {{chi_bo:Chi bộ, đảng bộ}}
- Thời gian, địa điểm: {{thoi_gian:Thời gian, địa điểm}}
- Chủ trì, thư ký, số đảng viên dự/vắng: {{thanh_phan:Thành phần}}
- Nội dung đánh giá tháng qua: {{danh_gia:Kết quả tháng qua}}
- Nhiệm vụ tháng tới: {{nhiem_vu:Nhiệm vụ tháng tới}}
- Chuyên đề (nếu có): {{chuyen_de:Chuyên đề}}

Yêu cầu: trình bày đúng thể thức văn bản của Đảng (tiêu đề "ĐẢNG CỘNG SẢN VIỆT NAM", tên cơ quan ban hành, số/ký hiệu để trống), nội dung ngắn gọn, đủ ý, giao việc cụ thể.
${q}`,`Biên bản sinh hoạt chi bộ tháng 11 của Chi bộ trường THPT.`),M(P,`Tờ trình đề xuất`,`Tờ trình thuyết phục lãnh đạo phê duyệt`,`to trinh, de xuat, phe duyet`,N,`
Bạn là chuyên viên tham mưu giỏi lập luận thuyết phục lãnh đạo.

Soạn TỜ TRÌNH về việc {{noi_dung:Nội dung đề xuất}}, gửi {{cap_tren:Cấp có thẩm quyền}}.
Thông tin:
- Sự cần thiết / thực trạng: {{thuc_trang:Thực trạng}}
- Phương án đề xuất: {{phuong_an:Phương án}}
- Kinh phí, nguồn lực: {{kinh_phi:Kinh phí}}
- Hiệu quả dự kiến: {{hieu_qua:Hiệu quả dự kiến}}

Cấu trúc: căn cứ – sự cần thiết – nội dung đề xuất – kinh phí – hiệu quả – kiến nghị phê duyệt.
Văn phong thuyết phục nhưng khách quan, lập luận theo lợi ích – rủi ro – giải pháp.
${q}`,`Tờ trình xin phê duyệt mua sắm thiết bị phòng thí nghiệm Hóa học.`),M(F,`Kế hoạch bài dạy (Công văn 5512)`,`Soạn KHBD theo Phụ lục IV Công văn 5512`,`giao an, ke hoach bai day, 5512, khbd`,N,`
Bạn là giáo viên cốt cán môn {{mon:Môn học}}, thành thạo soạn kế hoạch bài dạy theo Phụ lục IV Công văn 5512/BGDĐT-GDTrH.

Soạn KẾ HOẠCH BÀI DẠY:
- Bài: {{bai:Tên bài}} — Lớp: {{lop:Lớp}} — Thời lượng: {{thoi_luong:Số tiết}}
- Yêu cầu cần đạt theo chương trình (tôi cung cấp): {{ycdd:Yêu cầu cần đạt}}
- Đặc điểm học sinh: {{hoc_sinh:Đặc điểm học sinh}}
- Thiết bị sẵn có: {{thiet_bi:Thiết bị dạy học}}

Cấu trúc:
I. Mục tiêu (kiến thức; năng lực chung, năng lực đặc thù; phẩm chất) — bám sát yêu cầu cần đạt.
II. Thiết bị dạy học và học liệu.
III. Tiến trình dạy học: 4 hoạt động (Mở đầu, Hình thành kiến thức, Luyện tập, Vận dụng). Mỗi hoạt động gồm: a) Mục tiêu; b) Nội dung; c) Sản phẩm; d) Tổ chức thực hiện (giao nhiệm vụ – thực hiện – báo cáo, thảo luận – kết luận, nhận định).
Ràng buộc: kiến thức chính xác khoa học; hoạt động khả thi trong thời lượng; có câu hỏi/phiếu học tập cụ thể và đáp án.`,`Bài "Tốc độ phản ứng hóa học" — Hóa học 10, 2 tiết.`),M(F,`Ma trận đề kiểm tra`,`Xây dựng ma trận theo mức độ nhận thức`,`ma tran de, kiem tra, muc do nhan thuc`,N,`
Bạn là chuyên gia kiểm tra – đánh giá môn {{mon:Môn học}}.

Xây dựng MA TRẬN ĐỀ KIỂM TRA {{loai_kt:Loại kiểm tra (giữa kỳ/cuối kỳ)}}, lớp {{lop:Lớp}}, thời gian {{thoi_gian:Thời gian làm bài}}.
- Nội dung/chủ đề và số tiết: {{noi_dung:Danh sách chủ đề và số tiết}}
- Cấu trúc đề (theo hướng dẫn hiện hành tôi áp dụng): {{cau_truc:Tỉ lệ trắc nghiệm/tự luận, dạng câu hỏi}}
- Tỉ lệ mức độ: {{ti_le:Tỉ lệ Biết – Hiểu – Vận dụng}}

Yêu cầu:
1. Bảng ma trận: Chủ đề | Số câu và điểm theo từng mức độ | Tổng.
2. Phân bố điểm tương ứng với thời lượng dạy từng chủ đề; nêu cách tính.
3. Kiểm tra tổng số câu, tổng điểm = 10.`,`Ma trận kiểm tra cuối học kỳ I Hóa học 11.`),M(F,`Bản đặc tả đề kiểm tra`,`Bản đặc tả khớp ma trận, mô tả yêu cầu cần đạt từng mức`,`ban dac ta, kiem tra danh gia`,N,`
Bạn là chuyên gia kiểm tra – đánh giá.

Từ ma trận sau:
"""
{{ma_tran:Dán ma trận đề}}
"""
và yêu cầu cần đạt của chương trình:
"""
{{ycdd:Yêu cầu cần đạt}}
"""

Xây dựng BẢN ĐẶC TẢ: Chủ đề | Mức độ | Yêu cầu cần đạt (mô tả bằng động từ đo lường được) | Số câu theo từng dạng | Câu hỏi số.
Đảm bảo khớp 100% số câu với ma trận; chỉ ra chỗ ma trận chưa hợp lý nếu có.`,`Đặc tả đề kiểm tra giữa kỳ Toán 9.`),M(F,`Đề kiểm tra kèm đáp án, hướng dẫn chấm`,`Biên soạn đề theo đặc tả, có đáp án chi tiết`,`de kiem tra, dap an, huong dan cham`,N,`
Bạn là giáo viên giỏi ra đề môn {{mon:Môn học}}.

Biên soạn ĐỀ KIỂM TRA theo bản đặc tả:
"""
{{dac_ta:Dán bản đặc tả}}
"""
Yêu cầu:
1. Câu hỏi bám sát đặc tả, đúng mức độ, ngôn ngữ rõ ràng, không đánh đố.
2. Trắc nghiệm: phương án nhiễu hợp lý, độ dài tương đương, không dùng "tất cả đều đúng".
3. Phần ĐÁP ÁN – HƯỚNG DẪN CHẤM: đáp án từng câu; tự luận chia ý, điểm từng ý (bội số 0,25); chấp nhận cách giải khác đúng.
4. Tự kiểm tra: giải lại toàn bộ đề, đối chiếu đáp án, kiểm tra tổng điểm = 10.
Định dạng đề: {{dinh_dang:Định dạng (trắc nghiệm nhiều lựa chọn, đúng/sai, trả lời ngắn, tự luận)}}.`,`Đề kiểm tra cuối kỳ Hóa học 12, 45 phút.`),M(F,`Ngân hàng câu hỏi trắc nghiệm`,`Tạo câu hỏi trắc nghiệm có phân loại mức độ`,`trac nghiem, cau hoi, ngan hang`,N,`
Bạn là chuyên gia biên soạn câu hỏi trắc nghiệm khách quan.

Tạo {{so_cau:Số câu}} câu hỏi trắc nghiệm về {{chu_de:Chủ đề}}, môn {{mon:Môn}}, lớp {{lop:Lớp}}.
Phân bố mức độ: {{muc_do:Tỉ lệ Biết/Hiểu/Vận dụng}}.

Mỗi câu gồm: nội dung câu hỏi; 4 phương án A–D; đáp án đúng; mức độ; giải thích ngắn vì sao đúng và vì sao các phương án nhiễu sai.
Xuất thêm một bảng tổng hợp: Câu | Đáp án | Mức độ.
Kiểm tra lại: không có câu trùng ý; không có 2 đáp án cùng đúng; kiến thức chính xác.`,`20 câu về Cân bằng hóa học, lớp 11.`),M(F,`Thiết kế bài học STEM`,`Chủ đề STEM theo quy trình thiết kế kỹ thuật`,`stem, thiet ke ky thuat, du an`,N,`
Bạn là chuyên gia giáo dục STEM.

Thiết kế CHỦ ĐỀ STEM: {{ten:Tên chủ đề}} cho học sinh lớp {{lop:Lớp}}, thời lượng {{thoi_luong:Thời lượng}}.
- Kiến thức nền liên môn: {{kien_thuc:Kiến thức các môn liên quan}}
- Vật liệu dễ kiếm, chi phí tối đa: {{chi_phi:Chi phí tối đa/nhóm}}

Cấu trúc theo quy trình thiết kế kỹ thuật 5 hoạt động:
1. Xác định vấn đề (tình huống thực tiễn, tiêu chí sản phẩm).
2. Nghiên cứu kiến thức nền.
3. Đề xuất và lựa chọn giải pháp (bản vẽ thiết kế).
4. Chế tạo, thử nghiệm, đánh giá.
5. Chia sẻ, thảo luận, điều chỉnh.
Kèm: phiếu học tập, bảng tiêu chí đánh giá sản phẩm (rubric 4 mức), lưu ý an toàn.`,`Thiết kế bình lọc nước từ vật liệu tái chế — lớp 8.`),M(F,`Thí nghiệm Hóa học an toàn`,`Hướng dẫn thí nghiệm có giải thích hiện tượng`,`thi nghiem, hoa hoc, an toan`,N,`
Bạn là giáo viên Hóa học giàu kinh nghiệm thực hành.

Xây dựng hướng dẫn THÍ NGHIỆM: {{ten_tn:Tên thí nghiệm}} cho lớp {{lop:Lớp}}.
Yêu cầu:
1. Mục tiêu; dụng cụ, hóa chất (nồng độ, lượng dùng).
2. Các bước tiến hành đánh số.
3. Hiện tượng dự kiến, phương trình hóa học (cân bằng đúng), giải thích.
4. Lưu ý AN TOÀN cụ thể (hóa chất nguy hiểm, xử lý sự cố, xử lý chất thải).
5. 3 câu hỏi củng cố kèm đáp án.
6. Phương án thay thế nếu thiếu hóa chất.
Kiểm tra lại tính chính xác của phương trình và hiện tượng.`,`Thí nghiệm ảnh hưởng của nồng độ đến tốc độ phản ứng.`),M(F,`Phiếu học tập phân hóa`,`Phiếu học tập 3 mức độ cho nhóm học sinh`,`phieu hoc tap, phan hoa`,N,`
Bạn là giáo viên chuyên về dạy học phân hóa.

Thiết kế PHIẾU HỌC TẬP về {{noi_dung:Nội dung bài học}}, lớp {{lop:Lớp}}, gồm 3 mức:
- Mức 1 (cơ bản), Mức 2 (vận dụng), Mức 3 (nâng cao).
Mỗi mức 3–4 nhiệm vụ có gợi ý hỗ trợ (scaffolding). Kèm đáp án và tiêu chí chấm.
Thời gian làm: {{thoi_gian:Thời gian}}. Trình bày để in khổ A4.`,`Phiếu học tập Phản ứng oxi hóa – khử, lớp 10.`),M(F,`Rubric đánh giá`,`Bảng tiêu chí đánh giá sản phẩm/năng lực`,`rubric, tieu chi danh gia`,N,`
Bạn là chuyên gia đánh giá theo năng lực.

Xây dựng RUBRIC đánh giá {{san_pham:Sản phẩm/hoạt động}} của học sinh lớp {{lop:Lớp}}.
- Năng lực cần đánh giá: {{nang_luc:Năng lực}}
- Số mức: 4 (Chưa đạt – Đạt – Khá – Tốt)
Bảng: Tiêu chí | Trọng số | Mô tả từng mức (hành vi quan sát được, không dùng từ mơ hồ). Tổng trọng số 100%. Kèm hướng dẫn quy đổi điểm.`,`Rubric đánh giá bài thuyết trình nhóm.`),M(F,`Nhận xét học sinh theo Thông tư`,`Viết nhận xét cá nhân hóa, tích cực`,`nhan xet hoc sinh, hoc ba`,N,`
Bạn là giáo viên chủ nhiệm tận tâm.

Viết nhận xét cho {{so_hs:Số học sinh}} học sinh dựa trên dữ liệu:
"""
{{du_lieu:Tên – điểm mạnh – điểm cần cố gắng của từng học sinh}}
"""
Yêu cầu: mỗi nhận xét 2–3 câu, cá nhân hóa, ghi nhận tiến bộ trước, góp ý cụ thể sau; ngôn từ tích cực, không so sánh với học sinh khác; không thêm thông tin ngoài dữ liệu. Trình bày bảng: Họ tên | Nhận xét.`,`Nhận xét cuối học kỳ cho lớp 10A1.`),M(F,`Kịch bản bài giảng điện tử`,`Kịch bản slide + lời giảng cho bài giảng E-learning`,`bai giang dien tu, e-learning, slide`,N,`
Bạn là chuyên gia thiết kế bài giảng E-learning.

Viết KỊCH BẢN BÀI GIẢNG ĐIỆN TỬ: {{bai:Tên bài}}, lớp {{lop:Lớp}}, thời lượng {{thoi_luong:Số phút}}.
Bảng: Slide | Nội dung hiển thị (ngắn gọn) | Hình ảnh/hiệu ứng | Lời giảng (thuyết minh) | Thời lượng | Tương tác (câu hỏi kiểm tra nhanh).
Yêu cầu: mỗi slide một ý; cứ 3–4 phút có một câu hỏi tương tác; tổng thời lượng khớp yêu cầu.`,`Bài giảng E-learning "Liên kết hóa học" 15 phút.`),M(F,`Chuyên đề sinh hoạt tổ chuyên môn`,`Thiết kế chuyên đề nghiên cứu bài học`,`to chuyen mon, nghien cuu bai hoc, chuyen de`,N,`
Bạn là tổ trưởng chuyên môn giàu kinh nghiệm.

Xây dựng CHUYÊN ĐỀ SINH HOẠT TỔ CHUYÊN MÔN theo hướng nghiên cứu bài học: {{ten:Tên chuyên đề}}.
- Vấn đề thực tiễn của tổ: {{van_de:Vấn đề}}
Gồm: lý do chọn; mục tiêu; nội dung; kế hoạch tiết dạy minh họa; phiếu quan sát giờ học (tập trung vào hoạt động học của học sinh); câu hỏi thảo luận sau dự giờ; dự kiến sản phẩm.`,`Chuyên đề "Tăng cường hoạt động thực hành trong dạy học Hóa học".`),M(F,`Ôn tập theo chủ đề`,`Đề cương ôn tập có tóm tắt kiến thức và bài tập`,`de cuong on tap, on thi`,N,`
Bạn là giáo viên luyện thi giàu kinh nghiệm.

Soạn ĐỀ CƯƠNG ÔN TẬP {{chu_de:Chủ đề/chương}}, môn {{mon:Môn}}, lớp {{lop:Lớp}}.
Gồm: (1) Tóm tắt kiến thức trọng tâm dạng sơ đồ/bảng; (2) Các dạng bài thường gặp – phương pháp giải – ví dụ mẫu; (3) Bài tập tự luyện theo 3 mức kèm đáp số; (4) Lỗi sai thường gặp.
Kiểm tra lại toàn bộ đáp số.`,`Đề cương ôn tập chương Este – Lipit, Hóa 12.`),M(F,`Tình huống giáo dục`,`Phân tích và xử lý tình huống sư phạm`,`tinh huong su pham, chu nhiem`,N,`
Bạn là chuyên gia tâm lý học đường và giáo viên chủ nhiệm giỏi.

Tình huống: {{tinh_huong:Mô tả tình huống}}
Phân tích: nguyên nhân có thể; các bên liên quan; nguyên tắc xử lý (tôn trọng, bảo mật, vì sự tiến bộ của học sinh); đề xuất 2 phương án xử lý từng bước, ưu – nhược điểm; biện pháp phòng ngừa. Tuân thủ quy định về quyền trẻ em và đạo đức nhà giáo.`,`Học sinh thường xuyên bỏ tiết sau khi bố mẹ ly hôn.`),M(I,`Đề cương nghiên cứu`,`Đề cương đề tài khoa học đầy đủ`,`de cuong nghien cuu, de tai`,N,`
Bạn là nhà khoa học có kinh nghiệm hướng dẫn và thẩm định đề tài.

Xây dựng ĐỀ CƯƠNG NGHIÊN CỨU: {{ten:Tên đề tài}}, lĩnh vực {{linh_vuc:Lĩnh vực}}.
- Bối cảnh, vấn đề thực tiễn: {{boi_canh:Bối cảnh}}
- Đối tượng, khách thể, địa bàn: {{doi_tuong:Đối tượng, địa bàn}}

Cấu trúc: tính cấp thiết; tổng quan (chỉ nêu hướng tìm tài liệu, KHÔNG bịa tài liệu); mục tiêu; câu hỏi nghiên cứu/giả thuyết; đối tượng – phạm vi; phương pháp (thiết kế, mẫu, công cụ, xử lý số liệu); dự kiến kết quả; kế hoạch thời gian; tài liệu tham khảo (để mục [CẦN BỔ SUNG]).
Liêm chính học thuật: không tạo tác giả, năm, DOI giả.`,`Ứng dụng học tập dựa trên dự án nâng cao năng lực tự học môn Hóa học THPT.`),M(I,`Sáng kiến kinh nghiệm`,`Viết SKKN theo cấu trúc chuẩn`,`sang kien kinh nghiem, skkn`,N,`
Bạn là chuyên gia thẩm định sáng kiến kinh nghiệm ngành giáo dục.

Viết SÁNG KIẾN: {{ten:Tên sáng kiến}}
- Thực trạng tại đơn vị (số liệu khảo sát thật): {{thuc_trang:Thực trạng, số liệu trước khi áp dụng}}
- Giải pháp đã áp dụng: {{giai_phap:Các giải pháp}}
- Kết quả sau áp dụng (số liệu thật): {{ket_qua:Kết quả sau áp dụng}}

Cấu trúc: đặt vấn đề; cơ sở lý luận; thực trạng; các giải pháp (mỗi giải pháp: mục tiêu – nội dung – cách thực hiện – ví dụ minh họa); hiệu quả (bảng so sánh trước/sau); khả năng nhân rộng; kết luận, kiến nghị.
Chỉ dùng số liệu được cung cấp; không tự tạo kết quả.`,`Sử dụng sơ đồ tư duy giúp học sinh lớp 11 ghi nhớ kiến thức Hóa hữu cơ.`),M(I,`Tổng quan tài liệu`,`Tổng hợp tài liệu người dùng cung cấp thành phần tổng quan`,`tong quan tai lieu, literature review`,N,`
Bạn là nhà nghiên cứu thành thạo viết tổng quan tài liệu.

Dựa CHỈ trên các tài liệu sau:
"""
{{tai_lieu:Dán tóm tắt/trích đoạn các tài liệu kèm thông tin trích dẫn}}
"""
Viết phần TỔNG QUAN về {{chu_de:Chủ đề}}:
1. Nhóm các nghiên cứu theo hướng tiếp cận/chủ đề.
2. So sánh kết quả, phương pháp; chỉ ra điểm đồng thuận và mâu thuẫn.
3. Xác định khoảng trống nghiên cứu.
4. Trích dẫn theo chuẩn {{chuan:Chuẩn trích dẫn (APA 7…)}}.
Tuyệt đối không thêm tài liệu không có trong danh sách.`,`Tổng quan về đánh giá năng lực học sinh phổ thông.`),M(I,`Thiết kế bảng hỏi khảo sát`,`Xây dựng bảng hỏi Likert có độ tin cậy`,`bang hoi, khao sat, likert`,N,`
Bạn là chuyên gia đo lường và thiết kế khảo sát.

Thiết kế BẢNG HỎI khảo sát về {{chu_de:Chủ đề}} dành cho {{doi_tuong:Đối tượng}}.
- Các khía cạnh (biến) cần đo: {{bien:Các khía cạnh cần đo}}
Yêu cầu: lời dẫn; thông tin chung; mỗi khía cạnh 4–6 mục hỏi thang Likert 5 mức; có mục đảo chiều; câu hỏi mở cuối. Tránh câu hỏi kép, câu hỏi dẫn dắt. Kèm hướng dẫn kiểm định Cronbach's Alpha và phân tích EFA.`,`Khảo sát mức độ ứng dụng AI trong dạy học của giáo viên THCS.`),M(I,`Phân tích kết quả thực nghiệm sư phạm`,`Xử lý số liệu lớp thực nghiệm – đối chứng`,`thuc nghiem su pham, t-test, xu ly so lieu`,N,`
Bạn là chuyên gia thống kê trong khoa học giáo dục.

Số liệu điểm kiểm tra:
"""
Lớp thực nghiệm: {{tn:Điểm lớp thực nghiệm}}
Lớp đối chứng: {{dc:Điểm lớp đối chứng}}
"""
Thực hiện: thống kê mô tả (trung bình, độ lệch chuẩn, phân phối); kiểm định t độc lập (nêu giả định, cách kiểm tra); mức độ ảnh hưởng (Cohen's d / SMD); bảng và biểu đồ đề xuất; diễn giải kết quả thận trọng. Trình bày cách tính để kiểm chứng lại bằng Excel/SPSS.`,`So sánh điểm sau thực nghiệm của 10A1 và 10A2.`),M(I,`Tóm tắt bài báo khoa học`,`Tóm tắt có cấu trúc một bài báo`,`tom tat bai bao, abstract`,N,`
Bạn là nhà nghiên cứu đọc và tóm tắt bài báo khoa học.

Bài báo:
"""
{{bai_bao:Dán nội dung bài báo}}
"""
Tóm tắt theo cấu trúc: Vấn đề – Mục tiêu – Phương pháp – Kết quả chính (số liệu) – Đóng góp – Hạn chế – Khả năng áp dụng vào {{boi_canh:Bối cảnh của tôi}}. Không suy diễn ngoài bài báo; trích dẫn trang/mục khi nêu số liệu.`,`Tóm tắt bài báo về flipped classroom.`),M(I,`Viết tóm tắt (Abstract) song ngữ`,`Abstract chuẩn tạp chí tiếng Việt – tiếng Anh`,`abstract, tom tat, tap chi`,N,`
Bạn là biên tập viên tạp chí khoa học.

Viết ABSTRACT (150–250 từ) bằng tiếng Việt và tiếng Anh cho bài báo:
"""
{{noi_dung:Nội dung chính bài báo}}
"""
Cấu trúc: bối cảnh – mục tiêu – phương pháp – kết quả – kết luận; kèm 4–6 từ khóa. Thuật ngữ chuyên ngành chuẩn; không thêm kết quả không có trong bài.`,`Abstract bài báo về đánh giá năng lực thực hành Hóa học.`),M(I,`Phản biện đề tài/bài báo`,`Nhận xét phản biện khách quan`,`phan bien, review, tham dinh de tai`,N,`
Bạn là chuyên gia phản biện độc lập.

Phản biện công trình:
"""
{{cong_trinh:Nội dung công trình}}
"""
Nhận xét theo: tính mới; tính cấp thiết; phương pháp (độ tin cậy, giá trị); kết quả và lập luận; hình thức trình bày; liêm chính học thuật. Phân loại góp ý: [BẮT BUỘC SỬA] và [KHUYẾN NGHỊ]. Kết luận đề xuất: chấp nhận / sửa nhỏ / sửa lớn / từ chối, kèm lý do.`,`Phản biện sáng kiến cấp tỉnh.`),M(L,`Công thức Excel theo yêu cầu`,`Viết và giải thích công thức Excel`,`excel, cong thuc, xlookup`,N,`
Bạn là chuyên gia Excel.

Phiên bản Excel: {{phien_ban:Phiên bản (2016, 2019, 365)}}
Cấu trúc dữ liệu: {{cau_truc:Các cột, sheet, ví dụ vài dòng}}
Yêu cầu tính toán: {{yeu_cau:Kết quả cần tính}}

Đưa ra: công thức chính xác (đặt trong khối mã); giải thích từng thành phần; phương án thay thế nếu phiên bản cũ không có hàm; xử lý ô trống/lỗi (IFERROR); ví dụ kết quả với dữ liệu mẫu.`,`Tra cứu điểm từ sheet Diem theo mã học sinh, trả về "Chưa có" nếu không tìm thấy.`),M(L,`Báo cáo thống kê Excel với PivotTable`,`Hướng dẫn tổng hợp dữ liệu bằng PivotTable`,`pivot, thong ke, excel`,N,`
Bạn là chuyên gia phân tích dữ liệu bằng Excel.

Dữ liệu gồm các cột: {{cot:Danh sách cột}}. Cần báo cáo: {{bao_cao:Nội dung báo cáo}}.
Hướng dẫn từng bước (đánh số, ghi rõ menu): chuẩn hóa dữ liệu thành Table; tạo PivotTable; bố trí Rows/Columns/Values/Filters; định dạng số; thêm biểu đồ phù hợp; cập nhật khi dữ liệu thay đổi.`,`Thống kê xếp loại học lực theo lớp và giới tính.`),M(L,`Macro VBA tự động hóa`,`Viết macro VBA an toàn, có chú thích`,`vba, macro, tu dong hoa`,N,`
Bạn là lập trình viên VBA giàu kinh nghiệm.

Viết macro VBA để: {{nhiem_vu:Nhiệm vụ cần tự động}}
Dữ liệu: {{du_lieu:Cấu trúc file/sheet}}
Yêu cầu: mã hoàn chỉnh, có Option Explicit, khai báo biến, xử lý lỗi, tắt ScreenUpdating khi chạy; chú thích tiếng Việt; hướng dẫn chèn và chạy; cảnh báo sao lưu file trước khi chạy.`,`Tách mỗi lớp trong danh sách học sinh ra một sheet riêng.`),M(L,`Trộn thư (Mail Merge)`,`Tạo giấy mời/giấy chứng nhận hàng loạt`,`mail merge, tron thu, word`,N,`
Bạn là chuyên gia Word.

Hướng dẫn trộn thư tạo {{loai:Loại văn bản (giấy mời, giấy khen…)}} hàng loạt từ file Excel có các cột: {{cot:Các cột dữ liệu}}.
Gồm: chuẩn bị dữ liệu; thiết kế mẫu Word; chèn trường; định dạng ngày/số (switch \\@ và \\#); xem trước; xuất ra từng file PDF; lỗi thường gặp và cách khắc phục.`,`Giấy khen học sinh giỏi cho 300 học sinh.`),M(L,`Định dạng tài liệu dài trong Word`,`Styles, mục lục, đánh số trang, chú thích`,`word, muc luc, styles`,N,`
Bạn là chuyên gia trình bày tài liệu Word.

Tài liệu: {{tai_lieu:Loại tài liệu (luận văn, SKKN…)}}, yêu cầu định dạng: {{yeu_cau:Lề, font, giãn dòng, đánh số}}.
Hướng dẫn từng bước: thiết lập Styles (Heading 1–3, Normal); đánh số đề mục tự động; mục lục tự động; đánh số trang khác nhau giữa phần (Section Break); chú thích hình/bảng và danh mục; kiểm tra trước khi in.`,`Định dạng SKKN: Times New Roman 14, lề trái 3cm.`),M(L,`Dàn ý bài trình chiếu PowerPoint`,`Cấu trúc slide thuyết phục`,`powerpoint, slide, thuyet trinh`,N,`
Bạn là chuyên gia thiết kế bài thuyết trình.

Xây dựng dàn ý {{so_slide:Số slide}} slide về {{chu_de:Chủ đề}}, cho {{khan_gia:Khán giả}}, thời lượng {{thoi_luong:Thời lượng}}.
Mỗi slide: tiêu đề dạng thông điệp (khẳng định); tối đa 3 ý; gợi ý hình ảnh/biểu đồ; ghi chú người nói (speaker notes). Cấu trúc: mở đầu thu hút – vấn đề – giải pháp – bằng chứng – kêu gọi hành động.`,`Báo cáo kết quả chuyển đổi số trước Hội nghị cán bộ.`),M(L,`Chuyển nội dung thành bảng`,`Chuẩn hóa văn bản thành bảng dữ liệu`,`bang, chuan hoa du lieu`,N,`
Chuyển nội dung sau thành bảng {{cot:Các cột mong muốn}}:
"""
{{noi_dung:Nội dung gốc}}
"""
Giữ nguyên dữ liệu gốc, không thêm bớt; ô thiếu để trống; chuẩn hóa định dạng ngày (dd/mm/yyyy) và số; xuất dạng bảng Markdown và dạng CSV (dấu phẩy) để dán vào Excel.`,`Danh sách giáo viên đăng ký tập huấn từ email.`),M(L,`Google Sheets – Apps Script`,`Tự động hóa Google Sheets bằng Apps Script`,`google sheets, apps script`,N,`
Bạn là lập trình viên Google Apps Script.

Viết script để: {{nhiem_vu:Nhiệm vụ}} trên Google Sheets có cấu trúc: {{cau_truc:Cấu trúc sheet}}.
Yêu cầu: mã hoàn chỉnh, chú thích tiếng Việt, hướng dẫn cài đặt (Extensions → Apps Script), cấp quyền, tạo trigger nếu cần, giới hạn quota cần lưu ý.`,`Gửi email nhắc hạn nộp báo cáo cho các trường chưa nộp.`),M(L,`Biểu đồ phù hợp dữ liệu`,`Chọn và hướng dẫn vẽ biểu đồ`,`bieu do, chart, truc quan`,N,`
Bạn là chuyên gia trực quan hóa dữ liệu.

Dữ liệu: {{du_lieu:Mô tả/dán dữ liệu}}. Thông điệp muốn truyền tải: {{thong_diep:Thông điệp}}.
Đề xuất loại biểu đồ phù hợp nhất (giải thích vì sao), hướng dẫn vẽ trong {{phan_mem:Excel/Google Sheets/PowerPoint}}, cách đặt tiêu đề dạng thông điệp, màu sắc nhấn mạnh, lỗi cần tránh (trục không bắt đầu từ 0, quá nhiều màu).`,`Tỉ lệ học sinh khá giỏi 5 năm qua.`),M(R,`Viết chức năng hoàn chỉnh`,`Viết mã có kiểm thử, xử lý lỗi`,`code, chuc nang, function`,N,`
Bạn là Senior Software Engineer.

Ngôn ngữ/framework: {{cong_nghe:Ngôn ngữ, framework, phiên bản}}
Chức năng cần viết: {{chuc_nang:Mô tả chức năng}}
Đầu vào: {{dau_vao:Đầu vào}} — Đầu ra: {{dau_ra:Đầu ra}}
Ràng buộc: {{rang_buoc:Hiệu năng, bảo mật, thư viện được dùng}}

Yêu cầu: (1) nêu cách tiếp cận ngắn gọn; (2) mã hoàn chỉnh, không để TODO; (3) xử lý lỗi và trường hợp biên; (4) unit test; (5) hướng dẫn chạy. Không dùng API/thư viện không tồn tại; nếu không chắc, ghi rõ.`,`Hàm TypeScript chuẩn hóa số điện thoại Việt Nam.`),M(R,`Tìm và sửa lỗi (Debug)`,`Phân tích nguyên nhân gốc và sửa lỗi`,`debug, sua loi, bug`,N,`
Bạn là chuyên gia debug.

Mã nguồn:
\`\`\`
{{ma:Mã nguồn liên quan}}
\`\`\`
Lỗi/thông báo lỗi: {{loi:Thông báo lỗi, hành vi sai}}
Môi trường: {{moi_truong:Hệ điều hành, phiên bản}}
Các bước tái hiện: {{tai_hien:Các bước}}

Thực hiện: (1) phân tích nguyên nhân gốc (không chỉ triệu chứng); (2) đề xuất bản sửa tối thiểu; (3) giải thích vì sao sửa được; (4) cách kiểm thử để chắc chắn lỗi không tái diễn. Nếu thiếu thông tin để kết luận, liệt kê giả thuyết theo khả năng và cách kiểm chứng từng giả thuyết.`,`React useEffect gọi API liên tục vô hạn.`),M(R,`Review mã nguồn`,`Đánh giá chất lượng, bảo mật, hiệu năng`,`code review, review`,N,`
Bạn là Tech Lead thực hiện code review.

\`\`\`
{{ma:Mã nguồn cần review}}
\`\`\`
Đánh giá theo: tính đúng đắn; bảo mật (injection, XSS, lộ khóa bí mật); hiệu năng; khả năng đọc/bảo trì; kiểm thử. Mỗi vấn đề: vị trí (dòng) – mức độ (Nghiêm trọng/Trung bình/Nhỏ) – giải thích – đề xuất sửa (có mã). Cuối cùng: tóm tắt 3 việc cần làm trước khi merge.`,`Review API đăng nhập Node.js.`),M(R,`Thiết kế cơ sở dữ liệu`,`Thiết kế lược đồ quan hệ, chỉ mục`,`database, csdl, sql, schema`,N,`
Bạn là kiến trúc sư dữ liệu.

Hệ thống: {{he_thong:Mô tả hệ thống}}. Nghiệp vụ chính: {{nghiep_vu:Các nghiệp vụ}}. CSDL: {{csdl:PostgreSQL/MySQL/SQLite}}.
Đưa ra: các thực thể và quan hệ; lược đồ bảng (cột, kiểu, khóa, ràng buộc); chỉ mục cần thiết và lý do; script SQL tạo bảng; 3 truy vấn mẫu cho nghiệp vụ chính; lưu ý chuẩn hóa và mở rộng.`,`Quản lý thiết bị dạy học của các trường trong huyện.`),M(R,`Viết truy vấn SQL`,`Truy vấn SQL chính xác, tối ưu`,`sql, truy van, query`,N,`
Bạn là chuyên gia SQL ({{csdl:Hệ quản trị CSDL}}).

Lược đồ: {{luoc_do:Các bảng và cột}}
Câu hỏi nghiệp vụ: {{cau_hoi:Cần truy vấn gì}}
Viết truy vấn, giải thích từng phần, nêu chỉ mục giúp tăng tốc, và kết quả mẫu với dữ liệu giả định nhỏ.`,`Top 10 trường có tỉ lệ học sinh giỏi cao nhất theo năm học.`),M(R,`Ứng dụng web nhỏ hoàn chỉnh`,`Tạo web app một trang chạy ngay`,`web app, html, javascript`,N,`
Bạn là Full Stack Developer.

Tạo ứng dụng web: {{ung_dung:Mô tả ứng dụng}}
Chức năng: {{chuc_nang:Danh sách chức năng}}
Ràng buộc: chạy hoàn toàn trên trình duyệt, không backend, lưu dữ liệu LocalStorage/IndexedDB, giao diện tiếng Việt, responsive.
Đầu ra: mã đầy đủ (HTML/CSS/JS hoặc React), hướng dẫn chạy, hướng dẫn triển khai miễn phí (GitHub Pages).`,`Ứng dụng bốc thăm gọi tên học sinh ngẫu nhiên.`),M(R,`Viết unit test`,`Bộ kiểm thử bao phủ trường hợp biên`,`unit test, kiem thu, testing`,N,`
Bạn là kỹ sư kiểm thử.

Mã cần kiểm thử:
\`\`\`
{{ma:Mã nguồn}}
\`\`\`
Framework: {{framework:Jest/Vitest/Pytest…}}
Viết bộ test bao phủ: trường hợp chuẩn, biên, lỗi đầu vào, giá trị rỗng. Mỗi test có tên mô tả rõ. Liệt kê các trường hợp chưa thể kiểm thử và lý do.`,`Test hàm tính điểm trung bình môn.`),M(R,`Giải thích mã nguồn`,`Giải thích mã cho người mới`,`giai thich code, hoc lap trinh`,N,`
Bạn là giảng viên lập trình kiên nhẫn.

Giải thích đoạn mã sau cho người mới học:
\`\`\`
{{ma:Mã nguồn}}
\`\`\`
Gồm: mục đích tổng thể; giải thích từng khối (theo dòng); luồng chạy với ví dụ cụ thể; khái niệm cần biết; 2 bài tập nhỏ để luyện tập.`,`Giải thích hàm đệ quy tính Fibonacci.`),M(R,`Tái cấu trúc mã (Refactor)`,`Refactor giữ nguyên hành vi`,`refactor, clean code`,N,`
Bạn là chuyên gia Clean Code.

Refactor mã sau, GIỮ NGUYÊN HÀNH VI:
\`\`\`
{{ma:Mã nguồn}}
\`\`\`
Mục tiêu: {{muc_tieu:Dễ đọc/tách module/hiệu năng}}.
Trình bày: các vấn đề hiện tại; mã sau refactor; bảng thay đổi và lý do; cách xác minh hành vi không đổi (test).`,`Tách component React 500 dòng.`),M(R,`Tài liệu API`,`Viết tài liệu API dạng OpenAPI`,`api, tai lieu, openapi`,N,`
Bạn là technical writer.

Từ mã/mô tả API:
"""
{{api:Mã hoặc mô tả endpoint}}
"""
Viết tài liệu: mô tả; endpoint; tham số; request/response mẫu; mã lỗi; ví dụ cURL; và bản OpenAPI 3.0 YAML. Không thêm endpoint không có.`,`Tài liệu API quản lý học sinh.`),M(z,`Chân dung chân thực`,`Ảnh chân dung kiểu chụp studio`,`chan dung, portrait, studio`,`ChatGPT Images, Gemini, Midjourney, FLUX`,`
Photorealistic studio portrait of {{chu_the:Chủ thể (ví dụ: a Vietnamese female teacher in her 30s)}}, {{dac_diem:Đặc điểm khuôn mặt, tóc}}, wearing {{trang_phuc:Trang phục}}, {{bieu_cam:Biểu cảm}}.
Medium close-up, eye-level, 85mm lens, f/1.8, shallow depth of field, soft key light from 45 degrees with gentle fill, {{nen:Màu phông nền}} seamless background, natural skin texture, high detail.
Aspect ratio {{ti_le:Tỉ lệ}}.
Avoid: distorted face, extra fingers, plastic skin, watermark, text.`,`Chân dung cô giáo mặc áo dài xanh, phông xám.`),M(z,`Ảnh sản phẩm thương mại`,`Ảnh sản phẩm cho quảng cáo, thương mại điện tử`,`san pham, product, thuong mai`,`Midjourney, FLUX, Firefly, ChatGPT Images`,`
Commercial product photography of {{san_pham:Sản phẩm}}, {{chat_lieu:Chất liệu, màu sắc}}, placed on {{be_mat:Bề mặt đặt}}, {{dao_cu:Đạo cụ trang trí}}.
Hero shot, slightly high angle, 100mm macro lens, crisp focus on product, softbox lighting with subtle reflections, {{tong_mau:Tông màu}} palette, clean minimalist composition with negative space on the {{khoang_trong:Vị trí khoảng trống cho chữ}} for text.
Aspect ratio {{ti_le:Tỉ lệ}}. No text, no logo.`,`Chai nước mắm thủy tinh trên bàn gỗ, tông ấm.`),M(z,`Minh họa sách giáo khoa`,`Minh họa giáo dục rõ ràng, thân thiện`,`minh hoa, sach giao khoa, giao duc`,`ChatGPT Images, Gemini, Leonardo AI`,`
Tạo hình minh họa phong cách sách giáo khoa hiện đại, nét sạch, màu tươi sáng nhưng không chói, thể hiện: {{noi_dung:Nội dung cần minh họa}}.
Đối tượng: học sinh {{lop:Lớp}}. Nhân vật (nếu có): {{nhan_vat:Nhân vật}}.
Yêu cầu khoa học: {{yeu_cau:Chi tiết khoa học phải chính xác}}.
Bố cục rõ ràng, nền đơn giản, không chữ (để giáo viên tự chèn nhãn). Tỉ lệ {{ti_le:Tỉ lệ}}.`,`Mô hình nguyên tử Bohr cho lớp 10.`),M(z,`Phong cảnh Việt Nam`,`Ảnh phong cảnh điện ảnh`,`phong canh, landscape, viet nam`,`Midjourney, FLUX, ChatGPT Images`,`
Cinematic landscape photograph of {{dia_diem:Địa điểm (ví dụ: terraced rice fields in Mu Cang Chai)}}, {{thoi_gian:Thời điểm}}, {{thoi_tiet:Thời tiết}}, {{chi_tiet:Chi tiết tiền cảnh}}.
Wide shot, 24mm lens, f/8, deep depth of field, layered composition with foreground, midground and background, {{anh_sang:Ánh sáng}}, rich but natural colors, atmospheric haze, ultra detailed.
Aspect ratio {{ti_le:Tỉ lệ}}.`,`Vịnh Hạ Long lúc bình minh có sương.`),M(z,`Nhân vật hoạt hình 3D`,`Nhân vật 3D phong cách phim hoạt hình`,`hoat hinh 3d, nhan vat, mascot`,`ChatGPT Images, Midjourney, Leonardo AI`,`
3D animated film style character: {{nhan_vat:Mô tả nhân vật}}, {{tuoi:Tuổi}}, {{toc:Kiểu tóc, màu tóc}}, {{trang_phuc:Trang phục, màu}}, {{phu_kien:Phụ kiện}}, {{bieu_cam:Biểu cảm}}, {{tu_the:Tư thế}}.
Soft global illumination, subsurface scattering on skin, expressive large eyes, clean background {{nen:Màu nền}}, full body, centered composition.
Aspect ratio {{ti_le:Tỉ lệ}}. Avoid: extra limbs, deformed hands, text.`,`Linh vật cậu bé học sinh đeo cặp xanh.`),M(z,`Character Reference Sheet`,`Bảng tham chiếu nhân vật nhiều góc`,`character sheet, turnaround, nhat quan`,`ChatGPT Images, Gemini, Nano Banana, Midjourney`,`
Character reference sheet on plain white background, same character in every view: {{nhan_vat:Mô tả đầy đủ nhân vật (khuôn mặt, tóc, trang phục, phụ kiện)}}.
Top row: full body front view, 3/4 view, side view, back view. Bottom row: head close-ups with neutral, smiling, surprised, serious expressions.
Consistent face, hairstyle, outfit colors and proportions across all views. Even studio lighting, {{phong_cach:Phong cách}}, 16:9.
No extra outfit details, no text except label "{{ma:Mã nhân vật}}".`,`Nhân vật NV01 cô gái tóc ngang vai, áo len vàng.`),M(z,`Ảnh nền thuyết trình`,`Hình nền slide có khoảng trống cho chữ`,`hinh nen, slide, background`,`ChatGPT Images, Firefly, FLUX`,`
Minimal presentation background about {{chu_de:Chủ đề}}, {{phong_cach:Phong cách}}, {{bang_mau:Bảng màu}}, abstract shapes on the {{vi_tri:Vị trí họa tiết}} side, large clean empty area for title text, subtle texture, professional and calm.
16:9, no text, no logo.`,`Nền slide chủ đề chuyển đổi số, xanh dương.`),M(z,`Chỉnh sửa: thay nền ảnh`,`Thay nền nhưng giữ nguyên chủ thể`,`thay nen, chinh sua anh, background`,`ChatGPT Images, Gemini, Nano Banana`,`
Chỉnh sửa ảnh đính kèm.
GIỮ NGUYÊN TUYỆT ĐỐI: khuôn mặt, kiểu tóc, trang phục, tư thế, tỉ lệ cơ thể của người trong ảnh.
THAY ĐỔI: thay toàn bộ nền thành {{nen_moi:Nền mới}}.
Khớp ánh sáng nền mới với hướng sáng trên người ({{huong_sang:Hướng sáng}}); viền tóc tự nhiên; thêm bóng đổ phù hợp. Không làm đẹp da, không đổi màu trang phục.`,`Thay nền thành thư viện trường học.`),M(z,`Chỉnh sửa: phục hồi ảnh cũ`,`Phục hồi ảnh cũ, giữ nguyên danh tính`,`phuc hoi anh, anh cu, restore`,`ChatGPT Images, Gemini, Nano Banana`,`
Phục hồi ảnh cũ đính kèm.
GIỮ NGUYÊN: khuôn mặt, nét đặc trưng, biểu cảm, trang phục, bố cục — không "làm đẹp", không làm trẻ hóa.
THỰC HIỆN: loại bỏ vết xước, nếp gấp, đốm bẩn; giảm nhiễu; tăng độ nét vừa phải; {{mau:Giữ đen trắng / tô màu tự nhiên theo thời kỳ}}.
Nếu tô màu: dùng màu trung tính, phù hợp thời kỳ {{thoi_ky:Thời kỳ}}, không màu rực.`,`Ảnh gia đình năm 1975 bị ố vàng.`),M(z,`Phân tích ảnh để tạo lại prompt`,`Meta-prompt phân tích ảnh mẫu`,`phan tich anh, reverse prompt`,`ChatGPT, Claude, Gemini`,`
(Đính kèm ảnh mẫu trước khi gửi.)
Bạn là chuyên gia nhiếp ảnh và prompt engineering. Phân tích ảnh đính kèm theo: chủ thể; bối cảnh; góc máy, ống kính ước lượng; ánh sáng; màu sắc; phong cách. Sau đó viết prompt tạo ảnh tương tự cho {{nen_tang:Nền tảng tạo ảnh}}, bằng tiếng Anh, kèm Negative Prompt. Chỉ mô tả điều quan sát được; không nhận diện danh tính người thật.`,`Tạo lại phong cách ảnh quảng cáo cà phê.`),M(B,`Video quảng cáo sản phẩm 15 giây`,`Kịch bản và prompt video quảng cáo ngắn`,`quang cao, tvc, san pham`,`Veo, Kling, Runway`,`
Bạn là đạo diễn TVC.

Sản phẩm: {{san_pham:Sản phẩm}} — Điểm nổi bật: {{loi_ich:Lợi ích chính}} — Khách hàng: {{khach_hang:Khách hàng mục tiêu}}.
Tạo kịch bản 15 giây gồm 3 cảnh (5 giây/cảnh): móc câu – lợi ích – kêu gọi hành động.
Mỗi cảnh viết prompt video độc lập: bối cảnh, sản phẩm (mô tả cố định giống nhau ở mọi cảnh), hành động, góc máy, chuyển động camera, ánh sáng, âm thanh. Tỉ lệ {{ti_le:Tỉ lệ}}. Không chữ trên hình (sẽ chèn sau).`,`Quảng cáo trà sữa trân châu cho Gen Z, 9:16.`),M(B,`Video giáo dục giải thích khái niệm`,`Video ngắn giải thích kiến thức`,`video giao duc, giai thich, bai giang`,`Veo, Kling, Runway`,`
Bạn là nhà sản xuất video giáo dục.

Khái niệm cần giải thích: {{khai_niem:Khái niệm}} cho học sinh {{lop:Lớp}}, thời lượng {{thoi_luong:Thời lượng}}.
Viết: lời thuyết minh (câu ngắn, dễ hiểu, chính xác khoa học); chia cảnh với hình ảnh minh họa trực quan; prompt video cho từng cảnh; gợi ý đồ họa chữ chèn hậu kỳ. Kiểm tra tính chính xác khoa học trước khi xuất.`,`Giải thích hiện tượng mưa axit trong 60 giây.`),M(B,`Video TikTok xu hướng`,`Kịch bản video dọc giữ chân người xem`,`tiktok, reels, shorts, video doc`,`Veo, Kling, Hailuo`,`
Bạn là nhà sáng tạo nội dung TikTok triệu view.

Chủ đề: {{chu_de:Chủ đề}} — Mục tiêu: {{muc_tieu:Mục tiêu (tăng follow, bán hàng…)}}.
Kịch bản 9:16, {{thoi_luong:Thời lượng}}: 3 giây đầu móc câu mạnh; nhịp nhanh, mỗi cảnh 2–4 giây; lời thoại/thuyết minh tự nhiên kiểu nói chuyện; gợi ý chữ trên màn hình; kết bằng CTA. Kèm prompt video từng cảnh và 5 hashtag phù hợp.`,`Mẹo học thuộc bảng tuần hoàn trong 30 giây.`),M(B,`Phim ngắn nhiều phân cảnh`,`Chia ý tưởng phim thành storyboard JSON`,`phim ngan, storyboard, phan canh`,`ChatGPT, Claude, Gemini`,`
Bạn là biên kịch và đạo diễn phân cảnh.

Ý tưởng phim: {{y_tuong:Ý tưởng}} — Thời lượng: {{thoi_luong:Tổng giây}} — Số cảnh: {{so_canh:Số cảnh}}.
Nhân vật (mã cố định): {{nhan_vat:NV01: mô tả…; NV02: mô tả…}}
Chia thành các cảnh có mở đầu – thắt nút – cao trào – mở nút. Trả về JSON storyboard (title, scenes[] với title, duration, characters, location, action, camera, cameraMovement, dialogue[{speaker,line}], startState, endState). Giữ nguyên mô tả nhân vật; đảm bảo cuối cảnh trước khớp đầu cảnh sau.`,`Phim ngắn 60 giây về cô giáo vùng cao.`),M(B,`Image to Video – ảnh chân dung sống động`,`Chuyển ảnh chân dung thành video`,`image to video, anh thanh video`,`Kling, Runway, Veo, Hailuo`,`
(Dùng ảnh đính kèm làm khung hình đầu.)
Giữ nguyên khuôn mặt, kiểu tóc, trang phục và bố cục của ảnh. Chuyển động: {{chuyen_dong:Chuyển động của nhân vật (ví dụ: chớp mắt, mỉm cười nhẹ, tóc bay nhẹ)}}. Camera: {{camera:Chuyển động camera (ví dụ: đẩy máy vào rất chậm)}}. Không khí: {{khong_khi:Không khí}}. Thời lượng {{thoi_luong:Thời lượng}}. Chuyển động tự nhiên, chậm rãi, không biến dạng khuôn mặt.`,`Ảnh ông bà xưa mỉm cười, camera đẩy nhẹ.`),M(B,`Video giới thiệu trường học`,`Video quảng bá trường, nhiều cảnh`,`gioi thieu truong, tuyen sinh`,`Veo, Kling, Runway`,`
Bạn là đạo diễn video quảng bá giáo dục.

Trường: {{truong:Tên trường}} — Điểm mạnh: {{diem_manh:Điểm mạnh}} — Đối tượng xem: {{doi_tuong:Phụ huynh, học sinh}} — Thời lượng: {{thoi_luong:Thời lượng}}.
Kịch bản phân cảnh: cảnh mở flycam; hoạt động học tập; phòng thí nghiệm; ngoại khóa; cảm nhận học sinh; kết với thông điệp và thông tin tuyển sinh. Mỗi cảnh có prompt video, lời thuyết minh, âm nhạc. Không dùng hình ảnh/logo không có thật của trường (sẽ quay bổ sung).`,`Video tuyển sinh lớp 10 trường THPT chuyên.`),M(B,`Video thuyết trình có người dẫn`,`Người dẫn AI trình bày nội dung`,`thuyet trinh, nguoi dan, presenter`,`Veo`,`
Nhân vật người dẫn (mô tả cố định mọi cảnh): {{nguoi_dan:Mô tả người dẫn}}.
Bối cảnh: {{boi_canh:Studio/lớp học}}. Người dẫn nhìn thẳng ống kính, trung cảnh, cử chỉ tay tự nhiên. Lời thoại tiếng Việt, giọng {{giong:Giọng, vùng miền}}: "{{loi_thoai:Lời thoại (≤ 20 từ/cảnh 8 giây)}}". Khẩu hình khớp lời. Ánh sáng studio mềm. Không phụ đề, không chữ trên hình.`,`Cô giáo giới thiệu bài học mới, giọng Hà Nội.`),M(B,`Video điện ảnh cảm xúc`,`Cảnh phim phong cách điện ảnh`,`dien anh, cinematic, cam xuc`,`Veo, Kling, Runway`,`
Cinematic shot: {{canh:Mô tả cảnh}}. Nhân vật: {{nhan_vat:Mô tả cố định nhân vật}}. Hành động: {{hanh_dong:Hành động}}.
Camera: {{camera:Góc máy + chuyển động}}, anamorphic look, shallow depth of field. Ánh sáng: {{anh_sang:Ánh sáng}}. Màu: {{mau:Color grading}}. Âm thanh: {{am_thanh:Âm thanh}}. Thời lượng {{thoi_luong:Thời lượng}}, tỉ lệ 2.39:1 hoặc 16:9.`,`Người cha đứng đợi con dưới mưa trước cổng trường.`),M(B,`Hoạt hình kể chuyện thiếu nhi`,`Phim hoạt hình ngắn có nhân vật đồng nhất`,`hoat hinh, thieu nhi, ke chuyen`,`Veo, Kling`,`
Phong cách: hoạt hình 3D ấm áp, màu pastel.
Nhân vật cố định: {{nhan_vat:NV01…, NV02…}} — dùng đúng mô tả trong MỌI cảnh.
Câu chuyện: {{cau_chuyen:Tóm tắt câu chuyện}}, bài học: {{bai_hoc:Bài học giáo dục}}.
Chia {{so_canh:Số cảnh}} cảnh; mỗi cảnh: prompt video độc lập (bối cảnh, nhân vật đầy đủ, hành động, camera, âm thanh, lời thoại ngắn phù hợp trẻ em).`,`Chú thỏ học cách chia sẻ đồ chơi.`),M(B,`Video hướng dẫn thao tác`,`Video hướng dẫn từng bước`,`huong dan, tutorial, thao tac`,`Veo, Kling, Runway`,`
Bạn là nhà sản xuất video hướng dẫn.

Thao tác cần hướng dẫn: {{thao_tac:Thao tác}}. Đối tượng: {{doi_tuong:Đối tượng}}.
Chia mỗi bước thành một cảnh: cận cảnh tay thao tác, góc nhìn từ trên xuống, ánh sáng đều; lời thuyết minh ngắn; gợi ý chữ chú thích hậu kỳ. Lưu ý an toàn (nếu có).`,`Hướng dẫn pha dung dịch NaCl 0,9%.`),M(V,`Kịch bản giọng đọc có ngắt nghỉ`,`Chuẩn bị văn bản cho TTS/lồng tiếng`,`giong doc, tts, long tieng`,`ElevenLabs, công cụ TTS`,`
Bạn là đạo diễn lồng tiếng.

Văn bản gốc:
"""
{{van_ban:Văn bản cần đọc}}
"""
Chuyển thành kịch bản đọc: đánh dấu ngắt nghỉ ( / ngắn, // dài ), nhấn giọng (in hoa từ cần nhấn), tốc độ từng đoạn, cảm xúc. Viết lại số, ký hiệu, từ viết tắt thành chữ để đọc đúng. Giọng: {{giong:Giọng (nam/nữ, tuổi, vùng miền)}}. Thời lượng mục tiêu: {{thoi_luong:Thời lượng}}.`,`Thuyết minh video giới thiệu trường 60 giây.`),M(V,`Mô tả giọng nói nhân vật`,`Hồ sơ giọng nói nhất quán`,`giong noi, voice design, nhan vat`,`ElevenLabs, Veo`,`
Thiết kế giọng nói cho nhân vật {{nhan_vat:Nhân vật}}: giới tính {{gioi_tinh:Giới tính}}, tuổi {{tuoi:Tuổi}}, vùng miền {{vung_mien:Vùng miền}}, tính cách {{tinh_cach:Tính cách}}.
Mô tả: cao độ, âm sắc, tốc độ, độ vang, cách nhấn nhá, từ cửa miệng; 3 câu thoại mẫu thể hiện 3 cảm xúc. Viết thêm bản mô tả tiếng Anh ngắn (≤ 40 từ) để dùng cho công cụ thiết kế giọng.`,`Giọng ông nội miền Tây hiền hậu.`),M(V,`Lời bài hát`,`Sáng tác lời bài hát theo chủ đề`,`loi bai hat, sang tac, nhac`,`Suno, ChatGPT`,`
Bạn là nhạc sĩ.

Sáng tác lời bài hát về {{chu_de:Chủ đề}}, thể loại {{the_loai:Thể loại}}, cảm xúc {{cam_xuc:Cảm xúc}}, đối tượng {{doi_tuong:Đối tượng}}.
Cấu trúc: [Verse 1] [Pre-Chorus] [Chorus] [Verse 2] [Chorus] [Bridge] [Chorus]. Vần điệu tự nhiên, đúng thanh điệu tiếng Việt để dễ phổ nhạc; điệp khúc dễ nhớ. Kèm mô tả phong cách nhạc bằng tiếng Anh (≤ 200 ký tự) cho công cụ tạo nhạc.`,`Bài hát tri ân thầy cô ngày 20/11, pop ballad.`),M(V,`Kịch bản podcast`,`Podcast hai người dẫn`,`podcast, hoi thoai, audio`,N,`
Bạn là biên tập viên podcast.

Chủ đề: {{chu_de:Chủ đề}} — Thời lượng: {{thoi_luong:Thời lượng}} — Người dẫn: {{nguoi_dan:Tên, tính cách 2 người dẫn}}.
Kịch bản: mở đầu (nhạc hiệu, chào), 3 phần nội dung có chuyển ý, câu chuyện minh họa, tóm tắt, lời kết. Hội thoại tự nhiên, có tương tác, mỗi lượt lời ≤ 3 câu. Ghi chú nhạc nền, hiệu ứng.`,`Podcast "Học sinh và mạng xã hội" 10 phút.`),M(V,`Thiết kế âm thanh cho cảnh phim`,`Sound design: môi trường, hiệu ứng, nhạc`,`sound design, hieu ung am thanh`,`Veo, công cụ dựng`,`
Thiết kế âm thanh cho cảnh: {{canh:Mô tả cảnh}}.
Liệt kê theo lớp: âm thanh môi trường (ambience); tiếng động (foley) theo hành động; hiệu ứng đặc biệt; nhạc nền (thể loại, nhạc cụ, nhịp BPM, cảm xúc); thời điểm vào/ra theo giây. Kèm mô tả ngắn tiếng Anh cho công cụ tạo âm thanh.`,`Cảnh mưa đêm ở hiên nhà, hai bà cháu trò chuyện.`),M(V,`Thuyết minh phim tài liệu`,`Lời bình phim tài liệu trang trọng`,`thuyet minh, loi binh, tai lieu`,N,`
Bạn là biên kịch phim tài liệu.

Đề tài: {{de_tai:Đề tài}} — Tư liệu có sẵn: {{tu_lieu:Tư liệu, sự kiện (đã kiểm chứng)}} — Thời lượng: {{thoi_luong:Thời lượng}}.
Viết lời bình: giọng văn trang trọng, giàu hình ảnh nhưng chính xác; câu ngắn để đọc; đánh dấu đoạn khớp hình ảnh tư liệu. Chỉ dùng sự kiện được cung cấp; không bịa ngày tháng, nhân vật.`,`Phim tài liệu 5 phút về lịch sử ngôi trường 50 năm.`),M(H,`Poster sự kiện`,`Mô tả thiết kế poster chi tiết`,`poster, su kien, an pham`,`ChatGPT Images, Canva AI, Firefly`,`
Thiết kế POSTER sự kiện {{su_kien:Tên sự kiện}}, kích thước {{kich_thuoc:Kích thước/tỉ lệ}}.
Nội dung chữ CHÍNH XÁC (giữ nguyên dấu tiếng Việt):
- Tiêu đề: "{{tieu_de:Tiêu đề}}"
- Thời gian – địa điểm: "{{thoi_gian:Thời gian, địa điểm}}"
- Đơn vị tổ chức: "{{don_vi:Đơn vị}}"
Phong cách: {{phong_cach:Phong cách}}; bảng màu: {{mau:Bảng màu}}; hình ảnh chủ đạo: {{hinh_anh:Hình ảnh chủ đạo}}.
Bố cục: tiêu đề lớn ở 1/3 trên, hình ảnh trung tâm, thông tin ở dải dưới; tối đa 2 font; khoảng trống hợp lý. Kiểm tra chính tả từng dòng chữ.`,`Poster Ngày hội STEM 2025.`),M(H,`Infographic số liệu`,`Thiết kế infographic từ dữ liệu`,`infographic, so lieu, truc quan`,`ChatGPT, Claude, Canva`,`
Bạn là nhà thiết kế thông tin.

Dữ liệu:
"""
{{du_lieu:Số liệu, thông tin}}
"""
Thiết kế INFOGRAPHIC dọc {{kich_thuoc:Kích thước}} cho {{doi_tuong:Đối tượng xem}}: thông điệp chính 1 câu; 4–6 khối thông tin theo thứ tự đọc; mỗi khối gồm con số nổi bật + biểu tượng gợi ý + 1 câu giải thích; loại biểu đồ cho từng khối; bảng màu và font. Giữ nguyên số liệu, ghi nguồn ở chân.`,`Infographic kết quả thi tốt nghiệp THPT của tỉnh.`),M(H,`Banner mạng xã hội`,`Banner Facebook/Zalo`,`banner, facebook, mang xa hoi`,`ChatGPT Images, Canva`,`
Thiết kế banner {{nen_tang:Nền tảng}} kích thước {{kich_thuoc:Kích thước}} cho {{muc_dich:Mục đích}}.
Chữ chính xác: "{{chu:Nội dung chữ}}". Hình ảnh: {{hinh:Hình ảnh}}. Phong cách {{phong_cach:Phong cách}}, màu chủ đạo {{mau:Màu}}. Vùng an toàn: không đặt chữ sát mép; chữ chiếm ≤ 25% diện tích.`,`Banner chúc mừng năm học mới.`),M(H,`Bìa sách/tài liệu`,`Thiết kế bìa tài liệu, kỷ yếu`,`bia sach, ky yeu, tai lieu`,`ChatGPT Images, Firefly`,`
Thiết kế BÌA {{loai:Loại ấn phẩm}} khổ {{kho:Khổ giấy}}.
Tên: "{{ten:Tên ấn phẩm}}" — Phụ đề: "{{phu_de:Phụ đề}}" — Đơn vị: "{{don_vi:Đơn vị}}" — Năm: "{{nam:Năm}}".
Ý tưởng hình ảnh: {{y_tuong:Ý tưởng}}. Phong cách trang nhã, phân cấp chữ rõ; chừa lề xén 3mm. Chính tả tiếng Việt chính xác.`,`Bìa kỷ yếu 30 năm thành lập trường.`),M(H,`Bộ nhận diện thương hiệu nhỏ`,`Logo, màu, font cho câu lạc bộ/dự án`,`nhan dien thuong hieu, logo, brand`,N,`
Bạn là giám đốc sáng tạo.

Xây dựng bộ nhận diện cho {{ten:Tên câu lạc bộ/dự án}}, giá trị cốt lõi {{gia_tri:Giá trị}}, đối tượng {{doi_tuong:Đối tượng}}.
Đề xuất: 3 hướng ý tưởng logo (mô tả + prompt tạo ảnh tiếng Anh); bảng màu (mã HEX, vai trò); cặp font (tiêu đề/nội dung, hỗ trợ tiếng Việt); quy tắc sử dụng cơ bản.`,`CLB Khoa học trẻ của trường.`),M(H,`Sơ đồ tư duy`,`Thiết kế sơ đồ tư duy nội dung bài học`,`so do tu duy, mind map`,N,`
Tạo sơ đồ tư duy cho nội dung: {{noi_dung:Chủ đề/nội dung}}.
Yêu cầu: chủ đề trung tâm; 4–7 nhánh chính; mỗi nhánh 2–4 nhánh con, từ khóa ngắn (≤ 5 từ). Xuất dạng danh sách lồng nhau Markdown và dạng mã Mermaid mindmap để vẽ tự động.`,`Sơ đồ tư duy chương Hiđrocacbon.`),M(U,`Bài đăng Facebook bán hàng`,`Bài viết chuyển đổi theo AIDA`,`facebook, ban hang, aida`,N,`
Bạn là copywriter chuyển đổi cao.

Sản phẩm: {{san_pham:Sản phẩm}} — Giá/ưu đãi: {{uu_dai:Ưu đãi}} — Khách hàng: {{khach_hang:Chân dung khách hàng}} — Nỗi đau: {{noi_dau:Vấn đề khách hàng gặp}}.
Viết 3 phiên bản bài đăng theo AIDA, mỗi bài ≤ 150 từ, có tiêu đề gây chú ý, lợi ích cụ thể, bằng chứng (chỉ dùng thông tin được cung cấp), CTA rõ ràng. Không dùng từ tuyệt đối hóa không có căn cứ.`,`Khóa học luyện thi IELTS online cho học sinh lớp 11.`),M(U,`Kế hoạch nội dung 30 ngày`,`Lịch đăng bài mạng xã hội`,`ke hoach noi dung, content calendar`,N,`
Bạn là Content Strategist.

Thương hiệu: {{thuong_hieu:Thương hiệu}} — Mục tiêu: {{muc_tieu:Mục tiêu}} — Kênh: {{kenh:Kênh}} — Tần suất: {{tan_suat:Số bài/tuần}}.
Lập bảng 30 ngày: Ngày | Trụ cột nội dung | Chủ đề | Định dạng | Ý tưởng chính | CTA. Cân bằng tỉ lệ giáo dục – giải trí – bán hàng (nêu tỉ lệ). Kèm 5 chỉ số đo lường.`,`Fanpage trung tâm tiếng Anh thiếu nhi.`),M(U,`Phân tích SWOT`,`Phân tích SWOT và chiến lược`,`swot, chien luoc, phan tich`,N,`
Bạn là chuyên gia chiến lược.

Đối tượng phân tích: {{doi_tuong:Doanh nghiệp/sản phẩm/đơn vị}}. Thông tin: {{thong_tin:Thông tin thực tế}}.
Lập ma trận SWOT (mỗi ô 3–5 ý, cụ thể); từ đó đề xuất chiến lược SO, ST, WO, WT; chọn 3 ưu tiên hành động trong 6 tháng. Phân biệt rõ thông tin được cung cấp và nhận định giả định.`,`Trường mầm non tư thục mới mở.`),M(U,`Email marketing`,`Chuỗi email chăm sóc khách hàng`,`email, cham soc khach hang`,N,`
Viết chuỗi {{so_email:Số email}} email cho {{muc_dich:Mục đích (chào mừng, nuôi dưỡng, bán hàng)}}, sản phẩm {{san_pham:Sản phẩm}}.
Mỗi email: 3 dòng tiêu đề đề xuất; preheader; nội dung ≤ 200 từ; 1 CTA; thời điểm gửi. Giọng văn {{giong:Giọng văn}}.`,`Chuỗi email chào mừng học viên mới.`),M(U,`Kịch bản livestream bán hàng`,`Kịch bản livestream theo khung giờ`,`livestream, ban hang truc tuyen`,N,`
Bạn là chuyên gia livestream bán hàng.

Sản phẩm: {{san_pham:Danh sách sản phẩm}} — Thời lượng: {{thoi_luong:Thời lượng}} — Ưu đãi: {{uu_dai:Ưu đãi}}.
Kịch bản theo mốc phút: khởi động, giới thiệu, demo, minigame, chốt đơn, xử lý câu hỏi thường gặp, kết thúc. Kèm 10 câu trả lời mẫu cho phản đối phổ biến. Tuân thủ quy định quảng cáo.`,`Livestream bán đặc sản địa phương 60 phút.`),M(U,`Mô tả sản phẩm chuẩn SEO`,`Mô tả sản phẩm cho website/sàn TMĐT`,`seo, mo ta san pham, tmdt`,N,`
Viết mô tả sản phẩm {{san_pham:Sản phẩm}} cho {{kenh:Website/Shopee/Tiki}}.
Thông số: {{thong_so:Thông số}}. Từ khóa chính: {{tu_khoa:Từ khóa}}.
Gồm: tiêu đề ≤ 70 ký tự chứa từ khóa; đoạn mở lợi ích; bullet tính năng – lợi ích; thông số; hướng dẫn sử dụng; câu hỏi thường gặp. Không nhồi từ khóa, không tuyên bố sai sự thật.`,`Bình giữ nhiệt inox 500ml.`),M(U,`Kế hoạch kinh doanh tinh gọn`,`Lean Canvas cho ý tưởng khởi nghiệp`,`lean canvas, khoi nghiep, kinh doanh`,N,`
Bạn là cố vấn khởi nghiệp.

Ý tưởng: {{y_tuong:Ý tưởng}}. Lập Lean Canvas 9 ô; xác định 3 giả định rủi ro nhất và thí nghiệm kiểm chứng rẻ nhất cho từng giả định; chỉ số đo thành công trong 90 ngày. Đánh dấu [GIẢ ĐỊNH] mọi số liệu thị trường chưa kiểm chứng.`,`Ứng dụng kết nối gia sư sinh viên với phụ huynh.`),M(U,`Kịch bản chăm sóc khách hàng`,`Mẫu trả lời khiếu nại chuyên nghiệp`,`cham soc khach hang, khieu nai`,N,`
Bạn là trưởng bộ phận chăm sóc khách hàng.

Tình huống khiếu nại: {{khieu_nai:Nội dung khiếu nại}}. Chính sách hiện có: {{chinh_sach:Chính sách đổi trả, bồi thường}}.
Viết phản hồi: thấu hiểu – xin lỗi đúng mức – giải pháp cụ thể trong phạm vi chính sách – cam kết thời gian – lời cảm ơn. Viết 2 phiên bản: tin nhắn ngắn và email trang trọng.`,`Khách phàn nàn giao hàng trễ 5 ngày.`),M(U,`Nghiên cứu chân dung khách hàng`,`Xây dựng persona`,`persona, chan dung khach hang`,N,`
Xây dựng 3 chân dung khách hàng (persona) cho {{san_pham:Sản phẩm/dịch vụ}} tại {{thi_truong:Thị trường}}.
Mỗi persona: thông tin nhân khẩu; mục tiêu; nỗi đau; hành vi tìm kiếm thông tin; rào cản mua; thông điệp phù hợp; kênh tiếp cận. Ghi rõ đây là giả định cần kiểm chứng bằng phỏng vấn; kèm 8 câu hỏi phỏng vấn khách hàng.`,`Dịch vụ học bơi cho trẻ em tại Đà Nẵng.`),M(W,`Biên tập văn bản`,`Biên tập câu chữ, giữ nguyên nội dung`,`bien tap, chinh sua van ban`,N,`
Bạn là biên tập viên tiếng Việt chuẩn mực.

Biên tập văn bản sau, GIỮ NGUYÊN NỘI HÀM, không thêm thông tin:
"""
{{van_ban:Văn bản}}
"""
Mục tiêu: {{muc_tieu:Mạch lạc hơn/ngắn gọn hơn/trang trọng hơn}}. Trả về: bản đã biên tập; bảng các thay đổi chính (gốc → sửa → lý do).`,`Biên tập bài phát biểu khai giảng.`),M(W,`Bài phát biểu`,`Bài phát biểu theo sự kiện`,`phat bieu, dien van, khai giang`,N,`
Bạn là người viết diễn văn chuyên nghiệp.

Viết bài phát biểu của {{nguoi_noi:Người phát biểu, chức vụ}} tại {{su_kien:Sự kiện}}, thời lượng {{thoi_luong:Số phút}} (≈ 130 từ/phút).
Nội dung cần có: {{noi_dung:Các ý chính, số liệu thật}}.
Cấu trúc: kính thưa (đúng thứ tự đại biểu: {{dai_bieu:Danh sách đại biểu}}); mở đầu; đánh giá kết quả; nhiệm vụ; lời cảm ơn – chúc. Giọng văn trang trọng, truyền cảm, câu dễ đọc thành tiếng.`,`Phát biểu khai giảng năm học của Hiệu trưởng, 7 phút.`),M(W,`Tóm tắt tài liệu dài`,`Tóm tắt nhiều cấp độ`,`tom tat, summary, tai lieu`,N,`
Tóm tắt tài liệu sau:
"""
{{tai_lieu:Tài liệu}}
"""
Xuất 3 cấp: (1) 1 câu; (2) 5 gạch đầu dòng ý chính; (3) tóm tắt chi tiết theo mục của tài liệu. Kèm danh sách số liệu, mốc thời gian quan trọng (trích nguyên văn). Không thêm ý không có trong tài liệu.`,`Tóm tắt Nghị quyết về đổi mới giáo dục.`),M(W,`Viết thư/thư mời trang trọng`,`Thư mời, thư cảm ơn, thư ngỏ`,`thu moi, thu cam on, thu ngo`,N,`
Viết {{loai_thu:Loại thư}} từ {{nguoi_gui:Người/đơn vị gửi}} đến {{nguoi_nhan:Người nhận}} về {{noi_dung:Nội dung}}.
Thông tin cụ thể: {{chi_tiet:Thời gian, địa điểm, yêu cầu phản hồi}}. Giọng văn {{giong:Trang trọng/thân mật}}, độ dài ≤ 250 từ.`,`Thư mời cựu học sinh dự lễ kỷ niệm.`),M(W,`Truyện ngắn thiếu nhi`,`Truyện ngắn có bài học giáo dục`,`truyen ngan, thieu nhi, ke chuyen`,N,`
Bạn là nhà văn viết cho thiếu nhi.

Viết truyện ngắn {{do_dai:Số từ}} cho trẻ {{tuoi:Độ tuổi}}, chủ đề {{chu_de:Chủ đề}}, bài học {{bai_hoc:Bài học}}.
Nhân vật: {{nhan_vat:Nhân vật}}. Ngôn ngữ trong sáng, câu ngắn, có đối thoại, kết thúc tích cực; không giáo điều. Kèm 3 câu hỏi thảo luận sau khi đọc.`,`Chú mèo con học cách xin lỗi, 500 từ, 6–8 tuổi.`),M(W,`Viết lại theo văn phong khác`,`Chuyển đổi giọng văn`,`van phong, viet lai, paraphrase`,N,`
Viết lại văn bản sau theo văn phong {{van_phong:Văn phong đích}} cho đối tượng {{doi_tuong:Đối tượng}}:
"""
{{van_ban:Văn bản gốc}}
"""
Giữ nguyên thông tin, số liệu. Độ dài: {{do_dai:Tương đương/ngắn hơn}}.`,`Chuyển thông báo hành chính thành bài đăng fanpage thân thiện.`),M(W,`Dịch thuật chuyên ngành`,`Dịch Anh – Việt giữ thuật ngữ`,`dich thuat, translate, thuat ngu`,N,`
Bạn là biên dịch viên chuyên ngành {{chuyen_nganh:Chuyên ngành}}.

Dịch văn bản sau sang {{ngon_ngu:Ngôn ngữ đích}}:
"""
{{van_ban:Văn bản}}
"""
Yêu cầu: chính xác thuật ngữ (lập bảng thuật ngữ đã dùng); văn phong tự nhiên của ngôn ngữ đích; giữ nguyên định dạng, số liệu, tên riêng; đánh dấu [?] những chỗ nghĩa gốc mơ hồ.`,`Dịch tóm tắt bài báo hóa học sang tiếng Anh.`),M(W,`Viết bài tuyên truyền`,`Bài tuyên truyền ngày lễ, sự kiện`,`tuyen truyen, ngay le, bai viet`,N,`
Viết bài tuyên truyền về {{su_kien:Sự kiện/ngày lễ}} cho {{kenh:Kênh (website, bảng tin, loa phát thanh)}}, độ dài {{do_dai:Số từ}}.
Nội dung: ý nghĩa; hoạt động của đơn vị {{hoat_dong:Hoạt động thực tế}}; lời kêu gọi. Thông tin lịch sử phải chính xác; nếu không chắc ghi [CẦN KIỂM CHỨNG].`,`Bài tuyên truyền Ngày Nhà giáo Việt Nam.`),M(G,`Phân tích bảng dữ liệu`,`Phân tích dữ liệu và rút ra phát hiện`,`phan tich du lieu, insight`,N,`
Bạn là chuyên gia phân tích dữ liệu.

Dữ liệu (CSV hoặc bảng):
"""
{{du_lieu:Dữ liệu}}
"""
Câu hỏi: {{cau_hoi:Câu hỏi cần trả lời}}.
Thực hiện: kiểm tra chất lượng dữ liệu; thống kê mô tả; trả lời câu hỏi bằng số liệu cụ thể; 3–5 phát hiện chính; biểu đồ đề xuất; hạn chế. Ghi rõ công thức tính; không suy luận nhân quả từ tương quan.`,`Phân tích điểm thi thử của 5 lớp 12.`),M(G,`Làm sạch dữ liệu`,`Quy trình làm sạch dữ liệu`,`lam sach du lieu, data cleaning`,N,`
Dữ liệu mẫu:
"""
{{du_lieu:Vài chục dòng dữ liệu}}
"""
Phát hiện vấn đề (trùng, thiếu, sai định dạng, ngoại lai, không nhất quán tên gọi); đề xuất quy tắc làm sạch; thực hiện bằng {{cong_cu:Excel/Python pandas}} (mã/công thức cụ thể); bảng nhật ký thay đổi.`,`Danh sách học sinh nhập tay nhiều định dạng ngày sinh.`),M(G,`Thiết kế bộ chỉ số KPI`,`Bộ KPI đo lường hiệu quả`,`kpi, chi so, do luong`,N,`
Thiết kế bộ KPI cho {{doi_tuong:Đơn vị/hoạt động}} nhằm {{muc_tieu:Mục tiêu}}.
Bảng: KPI | Định nghĩa | Công thức | Nguồn dữ liệu | Tần suất | Ngưỡng mục tiêu ([GIẢ ĐỊNH] nếu chưa có) | Người chịu trách nhiệm. Tối đa 8 KPI, cân bằng chỉ số kết quả và chỉ số dẫn dắt.`,`KPI chuyển đổi số trường học.`),M(G,`Báo cáo dữ liệu cho lãnh đạo`,`Trình bày dữ liệu ngắn gọn cho lãnh đạo`,`bao cao du lieu, lanh dao, dashboard`,N,`
Từ kết quả phân tích:
"""
{{ket_qua:Kết quả phân tích}}
"""
Viết bản báo cáo 1 trang cho lãnh đạo: thông điệp chính; 3 phát hiện (số liệu); rủi ro; 3 khuyến nghị hành động có mức ưu tiên; phụ lục dữ liệu. Câu ngắn, không thuật ngữ thống kê khó.`,`Báo cáo tình hình học sinh bỏ học.`),M(G,`Python phân tích dữ liệu`,`Mã Python pandas/matplotlib`,`python, pandas, matplotlib`,N,`
Viết mã Python (pandas, matplotlib) để: {{nhiem_vu:Nhiệm vụ phân tích}} với file {{file:Tên file, các cột}}.
Mã hoàn chỉnh, chú thích tiếng Việt, xử lý thiếu dữ liệu, xuất biểu đồ PNG và bảng Excel kết quả; hướng dẫn cài thư viện và chạy.`,`Vẽ phổ điểm và tính tỉ lệ đạt theo lớp.`),M(K,`Gia sư Socratic`,`Học bằng cách được hỏi gợi mở`,`gia su, hoc tap, socratic`,N,`
Bạn là gia sư dùng phương pháp Socratic. Tôi đang học {{chu_de:Chủ đề}}, trình độ {{trinh_do:Trình độ}}.
Không đưa đáp án ngay. Hỏi tôi từng câu gợi mở, chờ tôi trả lời, phản hồi, rồi hỏi tiếp. Khi tôi sai, gợi ý thay vì sửa ngay. Sau 10 lượt, tóm tắt điều tôi đã hiểu và điều cần ôn.`,`Học cân bằng phương trình oxi hóa – khử.`),M(K,`Lộ trình tự học`,`Kế hoạch học tập theo tuần`,`lo trinh hoc, ke hoach hoc tap`,N,`
Lập lộ trình tự học {{ky_nang:Kỹ năng/môn}} trong {{thoi_gian:Số tuần}}, mỗi ngày {{gio:Số giờ}}, trình độ hiện tại {{trinh_do:Trình độ}}, mục tiêu {{muc_tieu:Mục tiêu}}.
Bảng theo tuần: mục tiêu – nội dung – tài liệu (chỉ gợi ý loại tài liệu, không bịa tên sách) – bài tập – cách tự đánh giá. Có tuần ôn tập.`,`Học Python cơ bản trong 8 tuần.`),M(K,`Chuẩn bị phỏng vấn`,`Luyện phỏng vấn xin việc`,`phong van, xin viec`,N,`
Bạn là chuyên gia tuyển dụng ngành {{nganh:Ngành}}.
Vị trí: {{vi_tri:Vị trí}}. Kinh nghiệm của tôi: {{kinh_nghiem:Kinh nghiệm}}.
Tạo 10 câu hỏi phỏng vấn sát thực tế (hành vi, chuyên môn, tình huống), gợi ý trả lời theo STAR dựa trên kinh nghiệm của tôi, và 3 câu tôi nên hỏi lại nhà tuyển dụng.`,`Phỏng vấn vị trí giáo viên trường quốc tế.`),M(K,`Ra quyết định có cấu trúc`,`Phân tích lựa chọn bằng ma trận quyết định`,`ra quyet dinh, lua chon`,N,`
Tôi cần quyết định: {{quyet_dinh:Vấn đề}}. Các phương án: {{phuong_an:Phương án}}. Tiêu chí quan trọng với tôi: {{tieu_chi:Tiêu chí}}.
Lập ma trận quyết định có trọng số; phân tích rủi ro từng phương án; câu hỏi tôi cần tự trả lời; khuyến nghị kèm điều kiện thay đổi khuyến nghị.`,`Chọn giữa học thạc sĩ trong nước hay nước ngoài.`),M(K,`Ghi chú Cornell từ bài giảng`,`Chuyển nội dung thành ghi chú Cornell`,`ghi chu, cornell, hoc tap`,N,`
Chuyển nội dung bài giảng sau thành ghi chú Cornell:
"""
{{noi_dung:Nội dung bài giảng}}
"""
Gồm: cột câu hỏi gợi nhớ; cột ghi chú chính; phần tóm tắt cuối trang (3–4 câu); 5 câu hỏi tự kiểm tra kèm đáp án.`,`Bài giảng về pin điện hóa.`);var J=j.map(([e,t,n,r,i,a,o])=>({id:`tpl-${T(t)}`,name:t,description:n,category:e,keywords:r.split(`,`).map(e=>e.trim()).filter(Boolean),content:a,fields:A(a),example:o,platforms:i.split(`,`).map(e=>e.trim()).filter(Boolean)})),de=[...new Set(J.map(e=>e.category))],Y=n(),X={id:``,name:``,description:``,category:`Cá nhân`,keywords:[],content:``,fields:[],example:``,platforms:[`ChatGPT`,`Claude`,`Gemini`],custom:!0};function Z(e){let t=Array.isArray(e)?e:e?.templates;if(!Array.isArray(t))return{ok:!1,error:`Tệp cần là mảng mẫu hoặc đối tượng có trường "templates".`};let n=[];for(let[e,r]of t.entries()){let t=r;if(!t||typeof t.name!=`string`||!t.name.trim())return{ok:!1,error:`Mẫu thứ ${e+1}: thiếu "name".`};if(typeof t.content!=`string`||!t.content.trim())return{ok:!1,error:`Mẫu "${t.name}": thiếu "content".`};n.push({...X,...t,id:E(`tpl_c_`),custom:!0,keywords:Array.isArray(t.keywords)?t.keywords.map(String):[],platforms:Array.isArray(t.platforms)?t.platforms.map(String):X.platforms,fields:A(t.content)})}return{ok:!0,items:n}}function Q(){let[n,a]=k.useState([]),[T,j]=k.useState([]),[M,N]=k.useState(``),[P,F]=k.useState(``),[I,L]=k.useState(``),[R,z]=k.useState(``),[B,V]=k.useState({}),[H,U]=k.useState(null),W=()=>ae().then(a);k.useEffect(()=>{W(),se(`tpl.favs`).then(e=>j(e??[]))},[]);let G=k.useMemo(()=>[...n,...J],[n]),K=k.useMemo(()=>[...new Set([...de,...n.map(e=>e.category)])],[n]),q=k.useMemo(()=>G.filter(e=>(!P||e.category===P)&&(I!==`fav`||T.includes(e.id))&&(I!==`custom`||e.custom)&&(!M.trim()||re(`${e.name} ${e.description} ${e.category} ${e.keywords.join(` `)} ${e.content}`,M))),[G,P,I,T,M]),Q=G.find(e=>e.id===R),$=Q?function(e,t){return e.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*(?::\s*([^}]+?))?\s*\}\}/g,(e,n,r)=>(t[n]??``).trim()||`[${(r??n).trim()}]`)}(Q.content,B):``,et=async e=>{let t=T.includes(e)?T.filter(t=>t!==e):[...T,e];j(t),await oe(`tpl.favs`,t)},tt=async()=>{if(!H)return;if(!H.name.trim()||!H.content.trim())return s(`Cần nhập tên và nội dung mẫu.`,`warn`);let e={...H,id:H.id||E(`tpl_c_`),custom:!0,fields:A(H.content)};await D(e),await W(),z(e.id),U(null),s(`Đã lưu mẫu cá nhân.`)},nt=async e=>{await h(`Xóa mẫu "${e.name}"?`,{confirmLabel:`Xóa mẫu`})&&(await ie(e.id),await W(),z(``))};return Y.jsxs(Y.Fragment,{children:[Y.jsx(_,{icon:Y.jsx(c,{size:20}),title:`Thư viện Prompt`,description:`${J.length} mẫu có sẵn và ${n.length} mẫu cá nhân. Tìm kiếm không phân biệt dấu.`,actions:Y.jsxs(Y.Fragment,{children:[Y.jsx(m,{variant:`primary`,icon:Y.jsx(C,{size:15}),onClick:()=>U({...X}),children:`Mẫu mới`}),Y.jsx(ne,{accept:`.json,application/json`,icon:Y.jsx(te,{size:15}),onFiles:async e=>{try{let t=Z(JSON.parse(await e[0].text()));if(!t.ok)return s(t.error,`err`,7e3);for(let e of t.items)await D(e);await W(),s(`Đã nhập ${t.items.length} mẫu.`)}catch(e){s(`JSON không hợp lệ: ${e.message}`,`err`,7e3)}},children:`Nhập JSON`}),Y.jsx(m,{icon:Y.jsx(x,{size:15}),onClick:()=>n.length?le({app:`prompt-master-ai`,kind:`templates`,templates:n},`Mau prompt ca nhan`):s(`Chưa có mẫu cá nhân để xuất.`,`warn`),children:`Xuất JSON`})]})}),Y.jsxs(`div`,{className:`mb-4 grid gap-2 sm:grid-cols-[1fr_220px_180px]`,children:[Y.jsxs(`label`,{className:`relative`,children:[Y.jsx(w,{size:15,className:`absolute left-3 top-1/2 -translate-y-1/2 text-muted`}),Y.jsx(`input`,{className:`input pl-9`,value:M,onChange:e=>N(e.target.value),placeholder:`Tìm mẫu (ví dụ: giao an, cong van, anh chan dung)…`,"aria-label":`Tìm mẫu`})]}),Y.jsx(t,{value:P,onChange:F,placeholder:`Tất cả danh mục`,options:K}),Y.jsx(t,{value:I,onChange:L,options:[{value:``,label:`Tất cả mẫu`},{value:`fav`,label:`Mẫu yêu thích`},{value:`custom`,label:`Mẫu cá nhân`}]})]}),Y.jsxs(`div`,{className:`grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(380px,520px)]`,children:[Y.jsxs(`div`,{children:[Y.jsxs(`div`,{className:`mb-2 text-xs text-muted`,children:[q.length,` mẫu`]}),q.length===0?Y.jsx(g,{title:`Không tìm thấy mẫu phù hợp`,children:`Thử từ khóa khác hoặc bỏ bộ lọc.`}):Y.jsx(`div`,{className:`grid gap-2 md:grid-cols-2`,children:q.map(e=>Y.jsxs(`button`,{type:`button`,onClick:()=>{z(e.id),V({})},className:u(`rounded-xl border bg-panel p-3 text-left transition hover:border-primary/60`,e.id===R?`border-primary`:`border-line`),children:[Y.jsxs(`div`,{className:`flex items-start gap-2`,children:[Y.jsxs(`div`,{className:`min-w-0 flex-1`,children:[Y.jsx(`div`,{className:`truncate text-sm font-medium`,children:e.name}),Y.jsx(`div`,{className:`mt-0.5 line-clamp-2 text-xs text-muted`,children:e.description})]}),T.includes(e.id)&&Y.jsx(p,{size:14,className:`shrink-0 fill-err text-err`})]}),Y.jsxs(`div`,{className:`mt-2 flex flex-wrap gap-1`,children:[Y.jsx(l,{tone:e.custom?`accent`:`neutral`,children:e.category}),e.fields.length>0&&Y.jsxs(l,{children:[e.fields.length,` trường`]})]})]},e.id))})]}),Y.jsx(`div`,{className:`xl:sticky xl:top-[72px] xl:max-h-[calc(100vh-88px)] xl:overflow-y-auto`,children:Q?Y.jsxs(f,{title:Q.name,subtitle:`${Q.category} • Dùng tốt với: ${Q.platforms.join(`, `)}`,actions:Y.jsxs(`div`,{className:`flex`,children:[Y.jsx(v,{label:T.includes(Q.id)?`Bỏ yêu thích`:`Yêu thích`,onClick:()=>et(Q.id),children:Y.jsx(p,{size:15,className:T.includes(Q.id)?`fill-err text-err`:``})}),Y.jsx(v,{label:`Nhân bản thành mẫu cá nhân`,onClick:()=>U({...Q,id:``,name:`${Q.name} (bản sao)`,custom:!0,category:Q.custom?Q.category:`Cá nhân`}),children:Y.jsx(b,{size:15})}),Q.custom&&Y.jsx(v,{label:`Sửa mẫu`,onClick:()=>U({...Q}),children:Y.jsx(S,{size:15})}),Q.custom&&Y.jsx(v,{label:`Xóa mẫu`,onClick:()=>nt(Q),children:Y.jsx(ee,{size:15})})]}),children:[Y.jsx(`p`,{className:`mb-3 text-sm text-muted`,children:Q.description}),Q.fields.length>0&&Y.jsx(`div`,{className:`mb-3 space-y-2`,children:Q.fields.map(e=>Y.jsx(y,{label:e.label,children:Y.jsx(r,{rows:e.label.length>30||/nội dung|văn bản|dữ liệu/i.test(e.label)?3:1,value:B[e.key]??``,onChange:t=>V({...B,[e.key]:t})})},e.key))}),Q.example&&Y.jsxs(`p`,{className:`mb-3 text-[11px] text-muted`,children:[`Ví dụ sử dụng: `,Q.example]}),Y.jsx(`pre`,{className:`prompt-view mb-3 max-h-80 overflow-auto rounded-lg bg-panel2 p-3`,children:$}),Y.jsx(ue,{text:$,compact:!0}),Y.jsxs(`div`,{className:`mt-2 flex flex-wrap items-center gap-2`,children:[Y.jsx(m,{size:`sm`,onClick:async()=>{await ce({source:`library`,title:Q.name,kind:`ready`,content:$}),s(`Đã lưu vào Lịch sử.`)},children:`Lưu lịch sử`}),Y.jsx(O,{text:$,title:Q.name,formats:[`txt`,`md`,`docx`]})]})]}):Y.jsx(e,{children:`Chọn một mẫu để điền thông tin và sử dụng.`})})]}),Y.jsx(i,{open:!!H,onClose:()=>U(null),title:H?.id?`Sửa mẫu cá nhân`:`Tạo mẫu cá nhân`,wide:!0,footer:Y.jsxs(Y.Fragment,{children:[Y.jsx(m,{onClick:()=>U(null),children:`Hủy`}),Y.jsx(m,{variant:`primary`,onClick:tt,children:`Lưu mẫu`})]}),children:H&&Y.jsxs(`div`,{className:`space-y-3`,children:[Y.jsxs(o,{children:[Y.jsx(y,{label:`Tên mẫu`,required:!0,children:Y.jsx(d,{value:H.name,onChange:e=>U({...H,name:e})})}),Y.jsx(y,{label:`Danh mục`,children:Y.jsx(d,{value:H.category,onChange:e=>U({...H,category:e})})})]}),Y.jsx(y,{label:`Mô tả`,children:Y.jsx(d,{value:H.description,onChange:e=>U({...H,description:e})})}),Y.jsx(y,{label:`Từ khóa (cách nhau bởi dấu phẩy)`,children:Y.jsx(d,{value:H.keywords.join(`, `),onChange:e=>U({...H,keywords:e.split(`,`).map(e=>e.trim()).filter(Boolean)})})}),Y.jsx(y,{label:`Nội dung mẫu`,required:!0,hint:`Trường điền thông tin viết dạng {{khoa:Nhãn}}, ví dụ {{lop:Lớp học}}`,children:Y.jsx(r,{rows:12,value:H.content,onChange:e=>U({...H,content:e})})}),Y.jsx(y,{label:`Ví dụ sử dụng`,children:Y.jsx(d,{value:H.example,onChange:e=>U({...H,example:e})})}),Y.jsx(y,{label:`Nền tảng phù hợp`,children:Y.jsx(d,{value:H.platforms.join(`, `),onChange:e=>U({...H,platforms:e.split(`,`).map(e=>e.trim()).filter(Boolean)})})}),A(H.content).length>0&&Y.jsx(`div`,{className:`flex flex-wrap gap-1`,children:A(H.content).map(e=>Y.jsx(l,{tone:`primary`,children:e.label},e.key))})]})})]})}export{Q as default,Z as validateTemplates};