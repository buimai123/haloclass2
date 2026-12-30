// Kịch bản Halo nhập vai. r: T = Halo là cô giáo (người dùng là học sinh), S = Halo là học sinh (người dùng là giáo viên).
// Mỗi lượt: m = nét mặt của Halo (wave, yay, hm, sad, sick, shy, think); h = câu Halo nói [tiếng Anh, nghĩa]; o = các câu trả lời [tiếng Anh, nghĩa, cách đọc, 1 = phù hợp / 0 = chưa hợp, câu Halo đáp lại (có thể bỏ)]
window.HALO_RP = [
 {r:'T', t:'Em đến lớp muộn', s:[
  {m:'hm', h:['Why are you late?','Sao em đến muộn?'], o:[["Sorry, I'm late.",'Em xin lỗi, em đến muộn ạ.','xo-ri, am lây-t',1],["I'm hungry.",'Em đói.','am hăng-gri',0],['Goodbye, teacher!','Em chào cô ạ! (khi ra về)','gút-bai, ti-chơ',0]]},
  {h:["It's OK. Are you ready?",'Không sao. Em sẵn sàng chưa?'], o:[["Yes, I'm ready.",'Vâng, em sẵn sàng rồi ạ.','dét, am re-đi',1],["It's sunny.",'Trời nắng ạ.','ít-x xăn-ni',0],['May I come in?','Em vào lớp được không ạ?','mây ai căm in',1,['Yes, come in, please.','Được, mời em vào.']]]},
  {h:['Go to your seat, please.','Em về chỗ nhé.'], o:[['Thank you, teacher!','Em cảm ơn cô ạ!','thanh-kiu, ti-chơ',1],["I don't agree.",'Em không đồng ý.','ai đôn-t ơ-gri',0],["I've finished.",'Em làm xong rồi.','ai-v phi-nít',0]]}]},
 {r:'T', t:'Em xin ra ngoài', s:[
  {m:'think', h:['Yes? Do you have a question?','Sao em? Em có câu hỏi à?'], o:[['May I go out?','Em ra ngoài được không ạ?','mây ai gâu ao',1],['May I go to the toilet?','Em đi vệ sinh được không ạ?','mây ai gâu tu đờ toi-lợt',1],['Good morning, teacher!','Em chào cô buổi sáng ạ!','gút mo-ninh, ti-chơ',0]]},
  {m:'think', h:['Are you OK?','Em có ổn không?'], o:[["I'm OK.",'Em ổn ạ.','am ô-kê',1,["That's good.",'Tốt rồi.']],['I have a stomachache.','Em bị đau bụng.','ai hév ơ xtấm-mợc-ây-c',1,["Oh no! I'm sorry.",'Ôi, tội em quá.']],["It's Monday.",'Hôm nay là thứ Hai.','ít-x mân-đây',0]]},
  {h:['Yes, you can. Be quick, please.','Được. Em nhanh lên nhé.'], o:[['Thank you, teacher!','Em cảm ơn cô ạ!','thanh-kiu, ti-chơ',1],["It's your turn.",'Đến lượt bạn.','ít-x do tơn',0],["No, I don't.",'Không ạ.','nâu, ai đôn-t',0]]}]},
 {r:'T', t:'Em chưa hiểu bài', s:[
  {m:'think', h:['Do you understand?','Em có hiểu không?'], o:[["Sorry, I don't understand.",'Em xin lỗi, em chưa hiểu ạ.','xo-ri, ai đôn-t ăn-đơ-xten',1],["I'm not sure.",'Em không chắc lắm.','am nót su-ơ',1],["I'm cold.",'Em lạnh.','am câu-đ',0]]},
  {h:["Don't worry. Listen again.",'Đừng lo. Em nghe lại nhé.'], o:[['Can you speak slowly, please?','Cô nói chậm được không ạ?','ken diu xpíc xlâu-li, pli-z',1,['Yes, of course.','Được chứ.']],['See you later!','Hẹn gặp lại!','xi diu lây-tơ',0],['Thank you, teacher!','Em cảm ơn cô ạ!','thanh-kiu, ti-chơ',1]]},
  {m:'think', h:['Is it clear now?','Giờ em hiểu rõ chưa?'], o:[['Yes, thank you!','Rồi ạ, em cảm ơn cô!','dét, thanh-kiu',1],['Can you say it again, please?','Cô nói lại được không ạ?','ken diu xây ít ơ-ghen, pli-z',1,['Yes, of course. Good question!','Được chứ. Em hỏi hay lắm!']],['May I borrow a pen?','Em mượn cái bút được không ạ?','mây ai bo-râu ơ pen',0]]}]},
 {r:'S', t:'Học sinh quên sách', s:[
  {m:'sad', h:['Sorry, I forgot my book.','Em xin lỗi, em quên sách ạ.'], o:[["Don't worry.",'Đừng lo.','đôn-t que-ri',1],['Goodbye, class!','Chào cả lớp! (khi ra về)','gút-bai, cla-x',0],['Look at the board.','Em nhìn lên bảng.','lúc ét đờ bo-đ',0]]},
  {m:'think', h:['What should I do?','Em phải làm gì ạ?'], o:[['Share with your partner.','Em xem chung với bạn nhé.','se quít do pát-nơ',1],['Turn on the light.','Em bật đèn lên.','tơn on đờ lai-t',0],['Excellent!','Xuất sắc!','éc-xơ-lần-t',0]]},
  {m:'wave', h:["Thank you! I'll remember next time.",'Em cảm ơn! Lần sau em sẽ nhớ ạ.'], o:[['Good! Sit down, please.','Tốt! Em ngồi xuống nhé.','gút! xít đao, pli-z',1],['Why are you late?','Sao em đến muộn?','quai a diu lây-t',0],["You're welcome.",'Không có gì.','do queo-cầm',1]]}]},
 {r:'S', t:'Học sinh bị mệt', s:[
  {m:'sick', end:'sick', h:['Teacher, I feel sick.','Thầy/cô ơi, em thấy không khỏe.'], o:[["What's wrong?",'Có chuyện gì vậy em?','quát-x roong',1],['Great idea!','Ý hay lắm!','grây-t ai-đia',0],['Read it aloud.','Em đọc to lên.','rít ít ơ-lao-đ',0]]},
  {m:'sick', h:['I have a headache.','Em bị đau đầu.'], o:[['Go and see the school nurse.','Em xuống phòng y tế nhé.','gâu en xi đờ xcun nơ-x',1],['Take a rest.','Em nghỉ một chút đi.','thây-c ơ rét',1],['Stand up, please.','Em đứng lên.','xten ắp, pli-z',0]]},
  {h:['Thank you, teacher.','Em cảm ơn thầy/cô ạ.'], o:[['Get well soon!','Mau khỏe nhé!','ghét queo xun',1],['Happy birthday!','Chúc mừng sinh nhật!','hép-pi bớt-đây',0],["Time's up!",'Hết giờ!','thai-m-z ắp',0]]}]},
 {r:'S', t:'Học sinh ngại trả lời', s:[
  {m:'shy', h:["I'm not sure, teacher.",'Em không chắc lắm ạ.'], o:[['You can do it!','Em làm được mà!','diu ken đu ít',1],["Don't worry. Try!",'Đừng lo. Em thử đi!','đôn-t que-ri. trai',1],['Close your books.','Gấp sách lại.','câu-z do búc-x',0]]},
  {m:'think', h:['Is the answer B?','Đáp án là B phải không ạ?'], o:[["That's right!",'Đúng rồi!','đét-x rai-t',1],['See you tomorrow.','Hẹn gặp lại ngày mai.','xi diu tu-mo-râu',0],['Open the window, please.','Em mở cửa sổ nhé.','âu-pần đờ quin-đâu, pli-z',0]]},
  {m:'yay', h:['Really? I did it!','Thật ạ? Em làm được rồi!'], o:[["I'm proud of you.",'Cô/thầy tự hào về em.','am prao-đ ợp diu',1],['Well done!','Giỏi lắm!','queo đăn',1],['Be quiet, please.','Trật tự nào.','bi quai-ợt, pli-z',0]]}]}
];
