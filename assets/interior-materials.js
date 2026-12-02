const interiorMaterials = {
  // Display names, sRGB base colour, preview surface, specular exponent, metallic fraction.
  linen:['Oat linen','كتان شوفاني','#cabda5','cloth',12,0],
  moss:['Moss velvet','مخمل طحلبي','#63715b','velvet',23,0],
  ivory:['Ivory twill','نسيج عاجي مبروم','#e4daca','cloth',12,0],
  sand:['Sand chenille','شانيل رملي','#c4a784','cloth',15,0],
  claret:['Claret velvet','مخمل عنابي','#805156','velvet',26,0],
  cognac:['Cognac leather','جلد بلون الكونياك','#ae7655','leather',43,0],
  boucle:['Chalk bouclé','بوكليه طباشيري','#d6d0c1','boucle',10,0],
  midnight:['Midnight velvet','مخمل أزرق داكن','#455263','velvet',28,0],
  olive:['Olive linen','كتان زيتوني','#8a8869','cloth',12,0],
  sage:['Sage wool','صوف مريمي','#9aa494','cloth',11,0],
  oak:['Honey oak','بلوط عسلي','#b38b5e','wood',34,0],
  ash:['Pale ash','خشب دردار فاتح','#c8ad88','wood',28,0],
  walnut:['Walnut','خشب الجوز','#795741','wood',36,0],
  teak:['Oiled teak','خشب الساج الزيتي','#a07954','wood',40,0],
  ebony:['Ebonised oak','بلوط مصبوغ بالأبنوس','#504740','wood',40,0],
  brass:['Brushed brass','نحاس أصفر مصقول بالفرشاة','#b49a65','metal',72,.83],
  bronze:['Aged bronze','برونز معتّق','#87725d','metal',65,.78],
  pewter:['Satin pewter','معدن بيوتر ساتاني','#a3a19c','metal',94,.85],
  travertine:['Honed travertine','ترافرتين مطفي','#c8b79b','travertine',30,0],
  limestone:['Cream limestone','حجر جيري كريمي','#d4cbb9','stone',21,0],
  marquina:['Black veined marble','رخام أسود معرّق','#494645','marble',95,0],
  creamMarble:['Beige marble','رخام بيج','#ccbaa2','marble',86,0],
  carrara:['Carrara marble','رخام كرارا','#d9d9d3','marble',92,0]
};
const interiorSlots={
  upholstery:['linen','moss','ivory','sand','claret','cognac','boucle','midnight','olive','sage'],
  timber:['oak','ash','walnut','teak','ebony'], metal:['brass','bronze','pewter'],
  stone:['travertine','limestone','marquina','creamMarble','carrara']
};
const interiorFixed={
  glass:['Clear glass','زجاج شفاف','#bad6d4','glass',160,0,.31],
  mirror:['Polished mirror','مرآة مصقولة','#b6c6c9','metal',180,.96],
  linen:['Cotton bedding','بياضات قطنية','#eae3d6','cloth',10,0],
  rubber:['Graphite rubber','مطاط غرافيتي','#484645','rubber',8,0]
};
