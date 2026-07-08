/*
    بيانات الألعاب
    ------------------
    عشان تضيف لعبة جديدة أو تعدل واحدة موجودة، عدّل الـ array ده بس.

    image: اسم صورة الغلاف (جنب باقي ملفات الموقع مباشرة). سيبها فاضية ""
           لو مفيش صورة، وهيظهر بديل بدلها.

    special: خاصية لتصميمات خاصة. Minecraft بقت "dirt" فبتظهر كبلوكة
             تراب (Dirt Block) بدل الصورة.

    ambient: نوع العناصر اللي بتطير في خلفية شاشة المكتبة عشان تعبر عن
             جو اللعبة دي. القيم المتاحة دلوقتي: "blocks" (بلوكات
             مايكرافت)، "rings" (خواتم دهب لـ Elden Ring)، "leaves"
             (ورق شجر لـ Stardew Valley). سيبها "" لو مش عايز عناصر طايرة.

    bg / accent: ألوان أجواء اللعبة.
    mood: جملة توصف جو اللعبة.
    mechanics: أهم آليات اللعب.
*/

const games = [
    {
        name: "Minecraft",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScr3EqiBFgrSL50D_5Ra-E1_PpcErpEAZpP2ON6Om1ow&s=10",
        special: "",
        ambient: "blocks",
        bg: "#1b2e1f",
        accent: "#7bd389",
        mood: "اللعبة دي عالم مفتوح مبني بالكامل من مكعبات، وحرية إبداع بلا حدود",
        mechanics: [
            "نظام Crafting: تجميع موارد وصناعة أدوات ومباني",
            "عالم Procedural مختلف في كل مرة تبدأ فيها",
            "وضعين أساسيين: Survival فيه خطر وموارد محدودة، و Creative للبناء الحر"
        ]
    },
    {
        name: "Elden Ring",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQWk9NacV1sBqNJUk5WrWuFlI93T_lqbxajO3QTdiVMiQ&s=10",
        special: "",
        ambient: "rings",
        bg: "#2a1710",
        accent: "#e0a06d",
        mood: "اللعبة دي عالم مظلم غامض مليان أساطير منسية وأعداء قساة",
        mechanics: [
            "نظام قتال Souls-like: التوقيت والصبر أهم من السرعة",
            "خريطة مفتوحة بدون فاست ترافيل إجباري في البداية",
            "بناء الشخصية حر تماماً بين القوة والسحر والرشاقة"
        ]
    },
    {
        name: "Stardew Valley",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCOLIP5ygg3Xke5JVfbCeu72P30OQ_Nqir194DmZwJrw&s",
        special: "",
        ambient: "leaves",
        bg: "#1a2e10",
        accent: "#a4d65e",
        mood: "اللعبة دي حياة ريفية هادية، شمس دافية، وإيقاع بطيء مريح",
        mechanics: [
            "زراعة ودورة مواسم بتأثر على المحاصيل والأنشطة",
            "علاقات مع أهل القرية بتتطور بمرور الوقت",
            "لا يوجد ضغط زمني حقيقي، تلعب بالسرعة اللي تريحك"
        ]
    },
    {
        name: "Spider-Man",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqolS0uxzvZLkNxT8ct5mVereViZPhZ1bBSiZCPFx-Kw&s",
        special: "",
        ambient: "webs",
        bg: "#2a0d10",
        accent: "#e23636",
        mood: "اللعبة دي إحساس التأرجح بين ناطحات السحاب وحماية مدينة نيويورك من الشر",
        mechanics: [
            "حركة Web-Swinging سلسة بتخليك تتنقل في المدينة كإنك بتطير",
            "قتال أكروباتي بيدمج الرشاقة مع أدوات وقدرات العنكبوت",
            "عالم مفتوح مليان مهام جانبية وقصص شخصية جوه المدينة"
        ]
    },
    {
        name: "R.E.P.O",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSAnrbbuyxe0GFoUCPsxF1paduykU1aevUZ37HGCJqWhg&s=10",
        special: "",
        ambient: "static",
        bg: "#1c1f1c",
        accent: "#9fb89f",
        mood: "اللعبة دي رعب تعاوني غريب، بتجمع غنايم ثمينة وانت خايف من صوت في الضلمة",
        mechanics: [
            "لعب تعاوني: كل فريق بيدخل يجمع أغراض ثمينة من مكان مسكون",
            "فيزياء حقيقية في حمل الأغراض بتخلي كل حركة فيها مخاطرة",
            "وحوش بتتفاعل مع الصوت، فالهدوء أحياناً بيبقى أقوى سلاح"
        ]
    },
    {
        name: "Hollow Knight",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS5cdwNkbfKc8Uq3kNVmwlhQUpUJJd2ZVSkp46FLePRgA&s=10",
        special: "",
        ambient: "embers",
        bg: "#10121e",
        accent: "#7fd0e0",
        mood: "اللعبة دي مملكة تحت الأرض منسية، مليانة حشرات وأسرار وحزن جميل",
        mechanics: [
            "قتال 2D دقيق بسيف صغير (Nail) بيحتاج توقيت ورد فعل سريع",
            "استكشاف حر لخريطة متشابكة، كل جزء بيكشفلك حاجة جديدة",
            "نظام Charms بيخليك تخصص أسلوب لعبك حسب اللي يريحك"
        ]
    },
    {
        name: "PEAK",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrtxWhokGYv3DxSCwECrv2qVs9V9DBGYM3SeK9rHhMeQ&s=10",
        special: "",
        ambient: "mist",
        bg: "#2a2f3a",
        accent: "#cfe3f0",
        mood: "اللعبة دي تسلق جبل جماعي، كل خطوة غلط ممكن تكلفكم كل التقدم اللي عملتوه",
        mechanics: [
            "تعاون حقيقي بين اللاعبين لتسلق مسار الجبل الصعب",
            "إدارة الـ Stamina والمخاطر البيئية زي البرد والانزلاق",
            "مسارات شبه عشوائية بتخلي كل رحلة تسلق مختلفة عن التانية"
        ]
    }
];
