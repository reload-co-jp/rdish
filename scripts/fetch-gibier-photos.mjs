// ジビエの残り写真を取得する。rdish のルートで実行: node scripts/fetch-gibier-photos.mjs
// 途中で止まっても、もう一度実行すれば未取得分だけ続きから取得する。
import { createRequire } from "module"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs"

const sharp = createRequire(process.cwd() + "/package.json")("sharp")
const DISHES = "data/dishes.json"
const CREDITS = "data/image-credits.json"
const PHOTOS = [
  {
    id: "wild-boar-meat",
    url: "https://upload.wikimedia.org/wikipedia/commons/5/5c/Meat_of_wild_boar01.jpg",
    first: true,
    credit: {
      title: "Meat of wild boar01.jpg",
      author: "takami torao (Koiroha (talk) 04:01, 27 June 2009 (UTC))",
      license: "Public domain",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Meat_of_wild_boar01.jpg",
    },
  },
  {
    id: "guineafowl-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Pintade_r%C3%B4tie_de_la_Dr%C3%B4me_et_l%C3%A9gumes_d%27%C3%A9t%C3%A9.jpg/1280px-Pintade_r%C3%B4tie_de_la_Dr%C3%B4me_et_l%C3%A9gumes_d%27%C3%A9t%C3%A9.jpg",
    first: true,
    credit: {
      title: "Pintade rôtie de la Drôme et légumes d'été.jpg",
      author: "Jeremy Keith",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Pintade_r%C3%B4tie_de_la_Dr%C3%B4me_et_l%C3%A9gumes_d%27%C3%A9t%C3%A9.jpg",
    },
  },
  {
    id: "moose-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Moose_meat.jpg/1280px-Moose_meat.jpg",
    first: true,
    credit: {
      title: "Moose meat.jpg",
      author: "BageBagTav43",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Moose_meat.jpg",
    },
  },
  {
    id: "elk-meat",
    url: "https://upload.wikimedia.org/wikipedia/commons/f/f5/Elk_%28482186353%29.jpg",
    first: false,
    credit: {
      title: "Elk (482186353).jpg",
      author: "Daniel R. Blume from Toledo, Ohio, USA",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Elk_(482186353).jpg",
    },
  },
  {
    id: "iguana-meat",
    url: "https://upload.wikimedia.org/wikipedia/commons/6/67/090628_iguana.JPG",
    first: false,
    credit: {
      title: "090628 iguana.JPG",
      author: "Luisfi",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:090628_iguana.JPG",
    },
  },
  {
    id: "capybara-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Capybaracropped.jpg/1280px-Capybaracropped.jpg",
    first: false,
    credit: {
      title: "Capybaracropped.jpg",
      author: "Giles Laurent",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Capybaracropped.jpg",
    },
  },
  {
    id: "cane-rat-meat",
    url: "https://upload.wikimedia.org/wikipedia/commons/c/cb/Thryonomys_swinderianus1.jpeg",
    first: false,
    credit: {
      title: "Thryonomys swinderianus1.jpeg",
      author:
        "Thryonomys_swinderianus.jpg: rbairdpccam derivative work: Jacek555",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Thryonomys_swinderianus1.jpeg",
    },
  },
  {
    id: "bushmeat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Bushmeat_-_Buschfleisch_Ghana.JPG/1280px-Bushmeat_-_Buschfleisch_Ghana.JPG",
    first: false,
    credit: {
      title: "Bushmeat - Buschfleisch Ghana.JPG",
      author: "Wikiseal",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Bushmeat_-_Buschfleisch_Ghana.JPG",
    },
  },
  {
    id: "springbok-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/174_Male_Springbok_in_Etosha_National_Park_Photo_by_Giles_Laurent.jpg/1280px-174_Male_Springbok_in_Etosha_National_Park_Photo_by_Giles_Laurent.jpg",
    first: false,
    credit: {
      title:
        "174 Male Springbok in Etosha National Park Photo by Giles Laurent.jpg",
      author: "Giles Laurent",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:174_Male_Springbok_in_Etosha_National_Park_Photo_by_Giles_Laurent.jpg",
    },
  },
  {
    id: "ptarmigan-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Rock_ptarmigan_%28Lagopus_muta_islandorum%29_female_breeding_Botnsvatn.jpg/1280px-Rock_ptarmigan_%28Lagopus_muta_islandorum%29_female_breeding_Botnsvatn.jpg",
    first: false,
    credit: {
      title:
        "Rock ptarmigan (Lagopus muta islandorum) female breeding Botnsvatn.jpg",
      author: "Charles J. Sharp",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Rock_ptarmigan_(Lagopus_muta_islandorum)_female_breeding_Botnsvatn.jpg",
    },
  },
  {
    id: "puffin-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Puffin_%28Fratercula_arctica%29.jpg/1280px-Puffin_%28Fratercula_arctica%29.jpg",
    first: false,
    credit: {
      title: "Puffin (Fratercula arctica).jpg",
      author: "Charles J. Sharp",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Puffin_(Fratercula_arctica).jpg",
    },
  },
  {
    id: "ortolan",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Ortolan_bunting_in_Sierra_de_Guara%2C_Aragon%2C_Spain.jpg/1280px-Ortolan_bunting_in_Sierra_de_Guara%2C_Aragon%2C_Spain.jpg",
    first: false,
    credit: {
      title: "Ortolan bunting in Sierra de Guara, Aragon, Spain.jpg",
      author: "Pierre Dalous",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Ortolan_bunting_in_Sierra_de_Guara,_Aragon,_Spain.jpg",
    },
  },
  {
    id: "armadillo-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Nine-banded_Armadillo.jpg/1280px-Nine-banded_Armadillo.jpg",
    first: false,
    credit: {
      title: "Nine-banded Armadillo.jpg",
      author: "http://www.birdphotos.com",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Nine-banded_Armadillo.jpg",
    },
  },
  {
    id: "yamadori-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Syrmaticus_soemmerringii_s1.jpg/1280px-Syrmaticus_soemmerringii_s1.jpg",
    first: false,
    credit: {
      title: "Syrmaticus soemmerringii s1.jpg",
      author: "Alpsdake",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Syrmaticus_soemmerringii_s1.jpg",
    },
  },
  {
    id: "hiyodori-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/The_brown-eared_bulbul_after_playing_with_water.jpg/1280px-The_brown-eared_bulbul_after_playing_with_water.jpg",
    first: false,
    credit: {
      title: "The brown-eared bulbul after playing with water.jpg",
      author: "Laitche",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:The_brown-eared_bulbul_after_playing_with_water.jpg",
    },
  },
  {
    id: "hazel-grouse-meat",
    url: "https://upload.wikimedia.org/wikipedia/commons/3/3b/Haselhuhn-01.jpg",
    first: false,
    credit: {
      title: "Haselhuhn-01.jpg",
      author: "Wilfried Berns",
      license: "CC BY-SA 2.0 de",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/de/deed.en",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Haselhuhn-01.jpg",
    },
  },
  {
    id: "rattlesnake-meat",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Crotalus_cerastes_mesquite_springs_CA-2.jpg/1280px-Crotalus_cerastes_mesquite_springs_CA-2.jpg",
    first: false,
    credit: {
      title: "Crotalus cerastes mesquite springs CA-2.jpg",
      author:
        "derivative work: Victorrocha (talk · contribs) Crotalus_cerastes_mesquite_springs_CA.JPG: Tigerhawkvok (talk · contribs)",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Crotalus_cerastes_mesquite_springs_CA-2.jpg",
    },
  },
  {
    id: "civet-de-lievre",
    url: "https://upload.wikimedia.org/wikipedia/commons/d/dc/Civet_de_li%C3%A8vre_pr%C3%A9sent%C3%A9_en_couronne.jpg",
    first: false,
    credit: {
      title: "Civet de lièvre présenté en couronne.jpg",
      author: "Charles Haynes",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Civet_de_li%C3%A8vre_pr%C3%A9sent%C3%A9_en_couronne.jpg",
    },
  },
  {
    id: "lievre-a-la-royale",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c0/Li%C3%A8vre_%C3%A0_la_royale%2C_restaurant_Les_Grands_Buffets.jpg/1280px-Li%C3%A8vre_%C3%A0_la_royale%2C_restaurant_Les_Grands_Buffets.jpg",
    first: false,
    credit: {
      title: "Lièvre à la royale, restaurant Les Grands Buffets.jpg",
      author: "Madroune",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Li%C3%A8vre_%C3%A0_la_royale,_restaurant_Les_Grands_Buffets.jpg",
    },
  },
  {
    id: "civet-de-sanglier",
    url: "https://upload.wikimedia.org/wikipedia/commons/c/c8/Civet_de_sanglier_en_Alsace.jpg",
    first: false,
    credit: {
      title: "Civet de sanglier en Alsace.jpg",
      author: "sprohon",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Civet_de_sanglier_en_Alsace.jpg",
    },
  },
  {
    id: "civet-de-sanglier",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Civet_de_Marcassin.JPG/1280px-Civet_de_Marcassin.JPG",
    first: false,
    credit: {
      title: "Civet de Marcassin.JPG",
      author: "Véronique PAGNIER",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Civet_de_Marcassin.JPG",
    },
  },
  {
    id: "civet-de-chevreuil",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Civet_de_chevreuil_aux_asperges_et_aux_champignons.jpg/1280px-Civet_de_chevreuil_aux_asperges_et_aux_champignons.jpg",
    first: false,
    credit: {
      title: "Civet de chevreuil aux asperges et aux champignons.jpg",
      author: "Flyinace2000",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Civet_de_chevreuil_aux_asperges_et_aux_champignons.jpg",
    },
  },
  {
    id: "lapin-a-la-moutarde",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Lapin_aux_deux_moutardes.jpg/1280px-Lapin_aux_deux_moutardes.jpg",
    first: false,
    credit: {
      title: "Lapin aux deux moutardes.jpg",
      author: "Arnaud 25",
      license: "CC0",
      licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Lapin_aux_deux_moutardes.jpg",
    },
  },
  {
    id: "gibelotte",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Gibelotte_de_lapin.jpg/1280px-Gibelotte_de_lapin.jpg",
    first: false,
    credit: {
      title: "Gibelotte de lapin.jpg",
      author: "Arnaud 25",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Gibelotte_de_lapin.jpg",
    },
  },
  {
    id: "sauce-grand-veneur",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Sauce_Grand_Veneur.jpg/1280px-Sauce_Grand_Veneur.jpg",
    first: false,
    credit: {
      title: "Sauce Grand Veneur.jpg",
      author: "Agathe B",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Sauce_Grand_Veneur.jpg",
    },
  },
  {
    id: "sauce-poivrade",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Sauce_poivrade.jpg/1280px-Sauce_poivrade.jpg",
    first: false,
    credit: {
      title: "Sauce poivrade.jpg",
      author: "Adrian Dreßler",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Sauce_poivrade.jpg",
    },
  },
  {
    id: "rabbit-pie",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/MeatPie.JPG/1280px-MeatPie.JPG",
    first: false,
    credit: {
      title: "MeatPie.JPG",
      author: "Jonathunder",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:MeatPie.JPG",
    },
  },
  {
    id: "pigeon-pie",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Pigeon_pie_with_beetroot.jpg/1280px-Pigeon_pie_with_beetroot.jpg",
    first: false,
    credit: {
      title: "Pigeon pie with beetroot.jpg",
      author: "Jessica Spengler",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Pigeon_pie_with_beetroot.jpg",
    },
  },
  {
    id: "coniglio-alla-ligure",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Coniglio_olive_pinoli.jpg/1280px-Coniglio_olive_pinoli.jpg",
    first: false,
    credit: {
      title: "Coniglio olive pinoli.jpg",
      author: "F Ceragioli",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Coniglio_olive_pinoli.jpg",
    },
  },
  {
    id: "pappardelle-al-cinghiale",
    url: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Pappardelle_ternane_al_cinghiale.jpg",
    first: false,
    credit: {
      title: "Pappardelle ternane al cinghiale.jpg",
      author: "I-Food",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Pappardelle_ternane_al_cinghiale.jpg",
    },
  },
  {
    id: "mocetta",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Mocetta.jpg/1280px-Mocetta.jpg",
    first: false,
    credit: {
      title: "Mocetta.jpg",
      author: "F Ceragioli",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Mocetta.jpg",
    },
  },
  {
    id: "spiedo-bresciano",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Spiedo_bresciano.jpg/1280px-Spiedo_bresciano.jpg",
    first: false,
    credit: {
      title: "Spiedo bresciano.jpg",
      author: "Sistoiv",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Spiedo_bresciano.jpg",
    },
  },
  {
    id: "tonno-di-coniglio",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/TonnoConiglio.jpg/1280px-TonnoConiglio.jpg",
    first: false,
    credit: {
      title: "TonnoConiglio.jpg",
      author: "AnticoMu90",
      license: "CC0",
      licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:TonnoConiglio.jpg",
    },
  },
  {
    id: "conejo-al-chocolate",
    url: "https://upload.wikimedia.org/wikipedia/commons/0/0f/Conill_a_la_xocolata.jpg",
    first: false,
    credit: {
      title: "Conill a la xocolata.jpg",
      author: "Slastic",
      license: "Public domain",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Conill_a_la_xocolata.jpg",
    },
  },
  {
    id: "gazpacho-manchego",
    url: "https://upload.wikimedia.org/wikipedia/commons/1/12/Gazpachos_Manchegos_Requena%27s_Style.JPG",
    first: false,
    credit: {
      title: "Gazpachos Manchegos Requena's Style.JPG",
      author: "Carlesmari",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Gazpachos_Manchegos_Requena%27s_Style.JPG",
    },
  },
  {
    id: "conejo-en-salmorejo",
    url: "https://upload.wikimedia.org/wikipedia/commons/b/b8/Conejo_en_salmorejo_y_Lasa%C3%B1a%2C_restaurace_Estrellas%2C_Gu%C3%ADa_de_Isora%2C_provincie_Santa_Cruz_de_Tenerife_02_%28cropped%29.jpg",
    first: false,
    credit: {
      title:
        "Conejo en salmorejo y Lasaña, restaurace Estrellas, Guía de Isora, provincie Santa Cruz de Tenerife 02 (cropped).jpg",
      author: "Fry72",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Conejo_en_salmorejo_y_Lasa%C3%B1a,_restaurace_Estrellas,_Gu%C3%ADa_de_Isora,_provincie_Santa_Cruz_de_Tenerife_02_(cropped).jpg",
    },
  },
  {
    id: "arroz-con-liebre",
    url: "https://upload.wikimedia.org/wikipedia/commons/d/da/Arroz-con-conejo-y-caracoles.jpg",
    first: false,
    credit: {
      title: "Arroz-con-conejo-y-caracoles.jpg",
      author: "Cehegin4u",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Arroz-con-conejo-y-caracoles.jpg",
    },
  },
  {
    id: "stuffat-tal-fenek",
    url: "https://upload.wikimedia.org/wikipedia/commons/a/a8/Malta_Rabbit_fried_with_wine_and_garlic.JPG",
    first: false,
    credit: {
      title: "Malta Rabbit fried with wine and garlic.JPG",
      author: "Chattacha",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Malta_Rabbit_fried_with_wine_and_garlic.JPG",
    },
  },
  {
    id: "ambelopoulia",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Ambelopoulia.jpg/1280px-Ambelopoulia.jpg",
    first: false,
    credit: {
      title: "Ambelopoulia.jpg",
      author: "George M. Groutas",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ambelopoulia.jpg",
    },
  },
  {
    id: "bidos",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Bi%C4%91us.png/1280px-Bi%C4%91us.png",
    first: false,
    credit: {
      title: "Biđus.png",
      author: "Huy Tran, Nina Veflen, Eva J. B. Jørgensen, Carlos Velasco",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bi%C4%91us.png",
    },
  },
  {
    id: "tjalknol",
    url: "https://upload.wikimedia.org/wikipedia/commons/c/c2/Knul-sliced.jpg",
    first: false,
    credit: {
      title: "Knul-sliced.jpg",
      author: "Anna Lagerberg",
      license: "Public domain",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Knul-sliced.jpg",
    },
  },
  {
    id: "brunswick-stew",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Brunswick_stew.jpg/1280px-Brunswick_stew.jpg",
    first: false,
    credit: {
      title: "Brunswick stew.jpg",
      author: "Joe Loong",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Brunswick_stew.jpg",
    },
  },
  {
    id: "burgoo",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Kentucky_burgoo.jpg/1280px-Kentucky_burgoo.jpg",
    first: false,
    credit: {
      title: "Kentucky burgoo.jpg",
      author: "Mack Male",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Kentucky_burgoo.jpg",
    },
  },
  {
    id: "pemmican",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Pemmican_ball.jpg/1280px-Pemmican_ball.jpg",
    first: false,
    credit: {
      title: "Pemmican ball.jpg",
      author: "Jen Arrr",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Pemmican_ball.jpg",
    },
  },
  {
    id: "flipper-pie",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Seal_Flipper_Pie_-_Woodstock_Colonial_Restaurant_%286061055845%29_%28cropped%29.jpg/1280px-Seal_Flipper_Pie_-_Woodstock_Colonial_Restaurant_%286061055845%29_%28cropped%29.jpg",
    first: false,
    credit: {
      title:
        "Seal Flipper Pie - Woodstock Colonial Restaurant (6061055845) (cropped).jpg",
      author: "Haydn Blackey from Cardiff, Wales",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Seal_Flipper_Pie_-_Woodstock_Colonial_Restaurant_(6061055845)_(cropped).jpg",
    },
  },
  {
    id: "laal-maas",
    url: "https://upload.wikimedia.org/wikipedia/commons/9/97/Laal-Maans.jpg",
    first: false,
    credit: {
      title: "Laal-Maans.jpg",
      author: "Hamzaghanchi",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Laal-Maans.jpg",
    },
  },
  {
    id: "hong-shao-ru-ge",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Chinese_squab_in_Huizhou%2C_April_2026_%282%29.jpg/1280px-Chinese_squab_in_Huizhou%2C_April_2026_%282%29.jpg",
    first: false,
    credit: {
      title: "Chinese squab in Huizhou, April 2026 (2).jpg",
      author: "Royal Sailor",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Chinese_squab_in_Huizhou,_April_2026_(2).jpg",
    },
  },
  {
    id: "taishi-she-geng",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/HK_Food_Snake_Soup_%E5%A4%AA%E5%8F%B2%E4%BA%94%E8%9B%87%E7%BE%B9_a.jpg/1280px-HK_Food_Snake_Soup_%E5%A4%AA%E5%8F%B2%E4%BA%94%E8%9B%87%E7%BE%B9_a.jpg",
    first: false,
    credit: {
      title: "HK Food Snake Soup 太史五蛇羹 a.jpg",
      author: "SNEXS",
      license: "CC BY-SA 3.0",
      licenseUrl: "http://creativecommons.org/licenses/by-sa/3.0/",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:HK_Food_Snake_Soup_%E5%A4%AA%E5%8F%B2%E4%BA%94%E8%9B%87%E7%BE%B9_a.jpg",
    },
  },
  {
    id: "taishi-she-geng",
    url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Snake_soup.jpg/1280px-Snake_soup.jpg",
    first: false,
    credit: {
      title: "Snake soup.jpg",
      author: "Ohconfucius (talk) (Uploads)",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Snake_soup.jpg",
    },
  },
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const save = (p, o) => writeFileSync(p, JSON.stringify(o, null, 2) + "\n")
const dishes = JSON.parse(readFileSync(DISHES, "utf-8"))
const credits = JSON.parse(readFileSync(CREDITS, "utf-8"))
let ok = 0
let failed = 0

for (const { id, url, first, credit } of PHOTOS) {
  const dish = dishes.find((d) => d.id === id)
  if (!dish) throw new Error(`料理が見つからない: ${id}（ブランチを確認）`)
  const images = dish.images ?? []
  if (images.some((p) => credits[p]?.sourceUrl === credit.sourceUrl)) continue

  const res = await fetch(url, {
    headers: { "User-Agent": "dish-image-downloader/1.0" },
  })
  if (res.status === 429) {
    console.log(
      `回数制限。${res.headers.get("retry-after") ?? "?"}秒以上空けて再実行。`
    )
    break
  }
  if (!res.ok) {
    console.log(`失敗 ${id}: HTTP ${res.status}`)
    failed++
    continue
  }
  let n = 1
  while (existsSync(`public/images/dishes/${id}/${n}.webp`)) n++
  const path = `/images/dishes/${id}/${n}.webp`
  mkdirSync(`public/images/dishes/${id}`, { recursive: true })
  await sharp(Buffer.from(await res.arrayBuffer()))
    .rotate()
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile("public" + path)
  dish.images = first ? [path, ...images] : [...images, path]
  credits[path] = credit
  save(DISHES, dishes)
  save(CREDITS, credits)
  console.log(`取得 ${id}`)
  ok++
  await sleep(1000)
}
console.log(`取得 ${ok}枚 / 失敗 ${failed}枚`)
