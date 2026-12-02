// Dimensions are overall design envelopes in millimetres. Each suite pairs a
// construction profile with upholstery, timber, metalwork and a stone finish.
const suites = [
  // id, English, Arabic, base, edge radius fraction, back rake, front treatment, finish palette
  ['sidr','Sidr','السدر','turned',.18,9,'reed',['linen','oak','brass','travertine']],
  ['rawan','Rawan','روان','sled',.28,13,'plain',['moss','walnut','bronze','limestone']],
  ['sahil','Sahil','الساحل','trestle',.42,11,'slat',['ivory','ash','pewter','limestone']],
  ['rimal','Rimal','الرمال','drum',.48,15,'channel',['sand','oak','bronze','travertine']],
  ['diwan','Diwan','الديوان','plinth',.10,8,'reed',['claret','walnut','brass','marquina']],
  ['liwan','Liwan','الليوان','taper',.13,12,'frame',['cognac','teak','bronze','creamMarble']],
  ['safa','Safa','الصفا','blade',.06,7,'plain',['ivory','ebony','pewter','carrara']],
  ['ghaym','Ghaym','الغيم','drum',.36,17,'frame',['boucle','ash','pewter','carrara']],
  ['wadi','Wadi','الوادي','trestle',.17,14,'reed',['moss','teak','bronze','travertine']],
  ['qamar','Qamar','القمر','sled',.41,10,'channel',['midnight','ebony','brass','carrara']],
  ['nakhil','Nakhil','النخيل','turned',.24,16,'slat',['olive','teak','brass','limestone']],
  ['andalus','Andalus','الأندلس','plinth',.32,12,'frame',['claret','oak','bronze','creamMarble']],
  ['oasis','Oasis','الواحة','blade',.22,10,'slat',['sage','ash','pewter','travertine']],
  ['amber','Amber','العنبر','taper',.33,14,'channel',['cognac','walnut','brass','marquina']]
].map(([id,en,ar,base,round,rake,detail,palette])=>({id,en,ar,base,round,rake,detail,palette}));

const rooms = {
  living:['Living room','غرفة المعيشة'], dining:['Dining room','غرفة الطعام'],
  bedroom:['Bedroom','غرفة النوم'], office:['Home office','المكتب المنزلي'],
  entry:['Entrance hall','المدخل'], hospitality:['Hospitality','الضيافة']
};
const types = [
  ['club-chair','Club chair','كرسي صالون بذراعين','living','seat',840,835,810],
  ['slipper-chair','Slipper chair','كرسي منخفض بلا ذراعين','bedroom','seat',650,745,740],
  ['wing-chair','Wingback chair','كرسي قراءة بمسند مجنّح','living','seat',850,850,1080],
  ['dining-chair','Dining chair','كرسي طعام','dining','seat',520,575,850],
  ['counter-stool','Counter stool','كرسي كاونتر','dining','seat',490,515,985],
  ['loveseat','Loveseat','أريكة ثنائية','living','seat',1540,875,820],
  ['salon-sofa','Salon sofa','أريكة صالون ثلاثية','living','seat',2230,940,845],
  ['chaise-sectional','Chaise sectional','أريكة زاوية بشيزلونج','living','seat',2680,1560,865],
  ['banquette','Dining banquette','كنبة طعام جدارية','dining','seat',1840,650,935],
  ['ottoman','Cocktail ottoman','بوف مركزي بصينية','living','seat',970,740,420],
  ['footstool','Footstool','مسند قدم منجّد','living','seat',575,420,355],
  ['bed-bench','Bedroom bench','مقعد نهاية السرير','bedroom','seat',1450,465,470],
  ['daybed','Bolster daybed','سرير نهاري بوسائد أسطوانية','hospitality','seat',2040,830,620],
  ['recamier','Reclining chaise','شيزلونج استرخاء مائل','bedroom','seat',1710,720,830],
  ['platform-bed','Platform bed','سرير بمنصّة منخفضة','bedroom','bed',1810,2190,995],
  ['wing-bed','Wingback bed','سرير بلوح رأس مجنّح','bedroom','bed',1910,2220,1320],
  ['canopy-bed','Canopy bed','سرير بمظلّة هيكلية','bedroom','bed',1900,2260,2210],
  ['panel-bed','Panel headboard bed','سرير بلوح رأس ممتد','bedroom','bed',2470,2200,1160],
  ['dining-table','Dining table','طاولة طعام مستطيلة','dining','table',2150,1030,750],
  ['breakfast-table','Breakfast table','طاولة إفطار دائرية','dining','table',1080,1080,740],
  ['coffee-table','Coffee table','طاولة قهوة','living','table',1250,715,385],
  ['end-table','Side table','طاولة جانبية','living','table',540,515,550],
  ['hall-console','Hall console','كونسول مدخل','entry','table',1470,385,800],
  ['writing-desk','Writing desk','مكتب كتابة','office','table',1510,730,745],
  ['dressing-table','Dressing table','طاولة زينة بمرآة','bedroom','table',1210,540,1430],
  ['nesting-tables','Nesting tables','طاولتان جانبيتان متداخلتان','living','table',840,525,485],
  ['nightstand','Nightstand','خزانة جانبية للسرير','bedroom','case',560,445,560],
  ['sideboard','Dining sideboard','بوفيه غرفة الطعام','dining','case',1890,475,850],
  ['media-cabinet','Media cabinet','وحدة تلفاز','living','case',2140,410,535],
  ['tallboy','Tall chest','خزانة أدراج طويلة','bedroom','case',745,480,1250],
  ['vitrine','Display vitrine','خزانة عرض زجاجية','dining','case',1040,430,1890],
  ['bookcase','Library bookcase','مكتبة رفوف مفتوحة','office','case',1240,390,1890],
  ['bar-cabinet','Drinks cabinet','خزانة ضيافة','hospitality','case',1100,510,1490],
  ['entry-cabinet','Entry cabinet','خزانة أحذية للمدخل','entry','case',1150,365,975],
  ['tea-trolley','Tea trolley','عربة تقديم الشاي','hospitality','trolley',790,465,845],
  ['valet-stand','Valet stand','حامل ملابس وملحقات','entry','valet',580,350,1110]
].map(([id,en,ar,room,form,width,depth,height])=>({id,en,ar,room,form,width,depth,height}));
module.exports={suites,types,rooms};
