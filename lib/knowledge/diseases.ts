// Standard disease names for the 30 crops.
// PlantVillage labels are the folder names in
// https://github.com/spMohanty/PlantVillage-Dataset (38 classes, triple underscore).
// A plantvillage link means that folder is this crop. same_pathogen means the
// folder is a related crop and this crop already has that disease. curated means
// the crop card names the disease and PlantVillage has no class for it.

export const PLANTVILLAGE_LABELS = [
  "Apple___Apple_scab",
  "Apple___Black_rot",
  "Apple___Cedar_apple_rust",
  "Apple___healthy",
  "Blueberry___healthy",
  "Cherry_(including_sour)___Powdery_mildew",
  "Cherry_(including_sour)___healthy",
  "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot",
  "Corn_(maize)___Common_rust_",
  "Corn_(maize)___Northern_Leaf_Blight",
  "Corn_(maize)___healthy",
  "Grape___Black_rot",
  "Grape___Esca_(Black_Measles)",
  "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
  "Grape___healthy",
  "Orange___Haunglongbing_(Citrus_greening)",
  "Peach___Bacterial_spot",
  "Peach___healthy",
  "Pepper,_bell___Bacterial_spot",
  "Pepper,_bell___healthy",
  "Potato___Early_blight",
  "Potato___Late_blight",
  "Potato___healthy",
  "Raspberry___healthy",
  "Soybean___healthy",
  "Squash___Powdery_mildew",
  "Strawberry___Leaf_scorch",
  "Strawberry___healthy",
  "Tomato___Bacterial_spot",
  "Tomato___Early_blight",
  "Tomato___Late_blight",
  "Tomato___Leaf_Mold",
  "Tomato___Septoria_leaf_spot",
  "Tomato___Spider_mites Two-spotted_spider_mite",
  "Tomato___Target_Spot",
  "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
  "Tomato___Tomato_mosaic_virus",
  "Tomato___healthy",
] as const;

export type PathogenType = "fungus" | "oomycete" | "bacteria" | "virus" | "protist" | "mite" | "insect" | "mollusk";
export type DiseaseKind = "disease" | "pest";
export type DiseaseSource = "plantvillage" | "same_pathogen" | "curated" | "ucipm";

export type Disease = {
  id: string;
  standardName: string;
  nameZh: string;
  pathogen: string | null;
  pathogenType: PathogenType;
  kind: DiseaseKind;
};

export type CropDisease = {
  cropSlug: string;
  diseaseId: string;
  source: DiseaseSource;
  plantvillageLabel: string | null;
  remedies: string[];
};

export const diseases: Disease[] = [
  { id: "bacterial-spot", standardName: "Bacterial spot", nameZh: "细菌性斑点病", pathogen: "Xanthomonas euvesicatoria species complex", pathogenType: "bacteria", kind: "disease" },
  { id: "tomato-early-blight", standardName: "Early blight", nameZh: "早疫病", pathogen: "Alternaria linariae", pathogenType: "fungus", kind: "disease" },
  { id: "late-blight", standardName: "Late blight", nameZh: "晚疫病", pathogen: "Phytophthora infestans", pathogenType: "oomycete", kind: "disease" },
  { id: "tomato-leaf-mold", standardName: "Leaf mold", nameZh: "叶霉病", pathogen: "Passalora fulva", pathogenType: "fungus", kind: "disease" },
  { id: "septoria-leaf-spot", standardName: "Septoria leaf spot", nameZh: "斑枯病", pathogen: "Septoria lycopersici", pathogenType: "fungus", kind: "disease" },
  { id: "two-spotted-spider-mite", standardName: "Two-spotted spider mite", nameZh: "二斑叶螨", pathogen: "Tetranychus urticae", pathogenType: "mite", kind: "pest" },
  { id: "tomato-target-spot", standardName: "Target spot", nameZh: "靶斑病", pathogen: "Corynespora cassiicola", pathogenType: "fungus", kind: "disease" },
  { id: "tomato-yellow-leaf-curl", standardName: "Tomato yellow leaf curl virus", nameZh: "番茄黄化曲叶病毒病", pathogen: "Tomato yellow leaf curl virus", pathogenType: "virus", kind: "disease" },
  { id: "tomato-mosaic-virus", standardName: "Tomato mosaic virus", nameZh: "番茄花叶病毒病", pathogen: "Tomato mosaic virus", pathogenType: "virus", kind: "disease" },
  { id: "potato-early-blight", standardName: "Early blight", nameZh: "早疫病", pathogen: "Alternaria solani", pathogenType: "fungus", kind: "disease" },
  { id: "cucurbit-powdery-mildew", standardName: "Powdery mildew", nameZh: "白粉病", pathogen: "Podosphaera xanthii", pathogenType: "fungus", kind: "disease" },
  { id: "verticillium-wilt", standardName: "Verticillium wilt", nameZh: "黄萎病", pathogen: "Verticillium dahliae", pathogenType: "fungus", kind: "disease" },
  { id: "potato-scab", standardName: "Common scab", nameZh: "疮痂病", pathogen: "Streptomyces scabiei", pathogenType: "bacteria", kind: "disease" },
  { id: "cucurbit-downy-mildew", standardName: "Downy mildew", nameZh: "霜霉病", pathogen: "Pseudoperonospora cubensis", pathogenType: "oomycete", kind: "disease" },
  { id: "watermelon-anthracnose", standardName: "Anthracnose", nameZh: "炭疽病", pathogen: "Colletotrichum orbiculare", pathogenType: "fungus", kind: "disease" },
  { id: "spinach-downy-mildew", standardName: "Downy mildew", nameZh: "霜霉病", pathogen: "Peronospora effusa", pathogenType: "oomycete", kind: "disease" },
  { id: "cercospora-leaf-spot", standardName: "Cercospora leaf spot", nameZh: "尾孢叶斑病", pathogen: "Cercospora beticola", pathogenType: "fungus", kind: "disease" },
  { id: "onion-downy-mildew", standardName: "Downy mildew", nameZh: "霜霉病", pathogen: "Peronospora destructor", pathogenType: "oomycete", kind: "disease" },
  { id: "allium-rust", standardName: "Rust", nameZh: "锈病", pathogen: "Puccinia allii", pathogenType: "fungus", kind: "disease" },
  { id: "allium-white-rot", standardName: "White rot", nameZh: "白腐病", pathogen: "Stromatinia cepivora", pathogenType: "fungus", kind: "disease" },
  { id: "bean-rust", standardName: "Rust", nameZh: "锈病", pathogen: "Uromyces appendiculatus", pathogenType: "fungus", kind: "disease" },
  { id: "pea-powdery-mildew", standardName: "Powdery mildew", nameZh: "白粉病", pathogen: "Erysiphe pisi", pathogenType: "fungus", kind: "disease" },
  { id: "clubroot", standardName: "Clubroot", nameZh: "根肿病", pathogen: "Plasmodiophora brassicae", pathogenType: "protist", kind: "disease" },
  { id: "basil-downy-mildew", standardName: "Downy mildew", nameZh: "霜霉病", pathogen: "Peronospora belbahrii", pathogenType: "oomycete", kind: "disease" },
  { id: "basil-fusarium-wilt", standardName: "Fusarium wilt", nameZh: "枯萎病", pathogen: "Fusarium oxysporum f. sp. basilici", pathogenType: "fungus", kind: "disease" },
  { id: "damping-off", standardName: "Damping-off", nameZh: "猝倒病", pathogen: "Pythium spp.", pathogenType: "oomycete", kind: "disease" },
  { id: "mint-rust", standardName: "Rust", nameZh: "锈病", pathogen: "Puccinia menthae", pathogenType: "fungus", kind: "disease" },
  { id: "rosemary-powdery-mildew", standardName: "Powdery mildew", nameZh: "白粉病", pathogen: "Golovinomyces biocellatus", pathogenType: "fungus", kind: "disease" },
  { id: "gray-mold", standardName: "Gray mold", nameZh: "灰霉病", pathogen: "Botrytis cinerea", pathogenType: "fungus", kind: "disease" },
  { id: "strawberry-powdery-mildew", standardName: "Powdery mildew", nameZh: "白粉病", pathogen: "Podosphaera aphanis", pathogenType: "fungus", kind: "disease" },
  { id: "strawberry-leaf-scorch", standardName: "Leaf scorch", nameZh: "叶焦病", pathogen: "Diplocarpon earlianum", pathogenType: "fungus", kind: "disease" },
  { id: "lettuce-downy-mildew", standardName: "Downy mildew", nameZh: "霜霉病", pathogen: "Bremia lactucae", pathogenType: "oomycete", kind: "disease" },
  { id: "carrot-leaf-blight", standardName: "Alternaria leaf blight", nameZh: "链格孢叶枯病", pathogen: "Alternaria dauci", pathogenType: "fungus", kind: "disease" },
  { id: "aphids", standardName: "Aphids", nameZh: "蚜虫", pathogen: "Aphididae", pathogenType: "insect", kind: "pest" },
  { id: "slugs", standardName: "Slugs", nameZh: "蛞蝓", pathogen: null, pathogenType: "mollusk", kind: "pest" },
  { id: "cabbageworm", standardName: "Cabbageworm", nameZh: "菜青虫", pathogen: "Pieris rapae", pathogenType: "insect", kind: "pest" },
  { id: "flea-beetle", standardName: "Flea beetle", nameZh: "跳甲", pathogen: "Phyllotreta spp.", pathogenType: "insect", kind: "pest" },
  { id: "leafminer", standardName: "Leafminer", nameZh: "潜叶蝇", pathogen: "Pegomya spp.", pathogenType: "insect", kind: "pest" },
  { id: "carrot-rust-fly", standardName: "Carrot rust fly", nameZh: "胡萝卜茎蝇", pathogen: "Psila rosae", pathogenType: "insect", kind: "pest" },
  { id: "onion-fly", standardName: "Onion fly", nameZh: "葱蝇", pathogen: "Delia antiqua", pathogenType: "insect", kind: "pest" },
  { id: "thrips", standardName: "Thrips", nameZh: "蓟马", pathogen: "Thrips tabaci", pathogenType: "insect", kind: "pest" },
  { id: "hornworm", standardName: "Tomato hornworm", nameZh: "番茄天蛾", pathogen: "Manduca quinquemaculata", pathogenType: "insect", kind: "pest" },
  { id: "colorado-potato-beetle", standardName: "Colorado potato beetle", nameZh: "马铃薯甲虫", pathogen: "Leptinotarsa decemlineata", pathogenType: "insect", kind: "pest" },
  { id: "cucumber-beetle", standardName: "Cucumber beetle", nameZh: "黄瓜甲虫", pathogen: "Acalymma vittatum", pathogenType: "insect", kind: "pest" },
  { id: "squash-vine-borer", standardName: "Squash vine borer", nameZh: "南瓜藤螟", pathogen: "Melittia cucurbitae", pathogenType: "insect", kind: "pest" },
];

const copper = ["copper-fungicide"];
const mildew = ["potassium-bicarbonate", "sulfur"];
const none: string[] = [];

export const cropDiseases: CropDisease[] = [
  { cropSlug: "tomato", diseaseId: "bacterial-spot", source: "plantvillage", plantvillageLabel: "Tomato___Bacterial_spot", remedies: ["copper-fungicide", "bacillus-subtilis"] },
  { cropSlug: "tomato", diseaseId: "tomato-early-blight", source: "plantvillage", plantvillageLabel: "Tomato___Early_blight", remedies: ["copper-fungicide", "bacillus-subtilis"] },
  { cropSlug: "tomato", diseaseId: "late-blight", source: "plantvillage", plantvillageLabel: "Tomato___Late_blight", remedies: copper },
  { cropSlug: "tomato", diseaseId: "tomato-leaf-mold", source: "plantvillage", plantvillageLabel: "Tomato___Leaf_Mold", remedies: ["copper-fungicide", "bacillus-subtilis"] },
  { cropSlug: "tomato", diseaseId: "septoria-leaf-spot", source: "plantvillage", plantvillageLabel: "Tomato___Septoria_leaf_spot", remedies: copper },
  { cropSlug: "tomato", diseaseId: "two-spotted-spider-mite", source: "plantvillage", plantvillageLabel: "Tomato___Spider_mites Two-spotted_spider_mite", remedies: ["insecticidal-soap", "neem-oil"] },
  { cropSlug: "tomato", diseaseId: "tomato-target-spot", source: "plantvillage", plantvillageLabel: "Tomato___Target_Spot", remedies: copper },
  { cropSlug: "tomato", diseaseId: "tomato-yellow-leaf-curl", source: "plantvillage", plantvillageLabel: "Tomato___Tomato_Yellow_Leaf_Curl_Virus", remedies: none },
  { cropSlug: "tomato", diseaseId: "tomato-mosaic-virus", source: "plantvillage", plantvillageLabel: "Tomato___Tomato_mosaic_virus", remedies: none },
  { cropSlug: "tomato", diseaseId: "hornworm", source: "curated", plantvillageLabel: null, remedies: ["bacillus-thuringiensis"] },
  { cropSlug: "bell-pepper", diseaseId: "bacterial-spot", source: "plantvillage", plantvillageLabel: "Pepper,_bell___Bacterial_spot", remedies: copper },
  { cropSlug: "bell-pepper", diseaseId: "aphids", source: "curated", plantvillageLabel: null, remedies: ["insecticidal-soap", "neem-oil"] },
  { cropSlug: "chili-pepper", diseaseId: "bacterial-spot", source: "same_pathogen", plantvillageLabel: null, remedies: copper },
  { cropSlug: "chili-pepper", diseaseId: "aphids", source: "curated", plantvillageLabel: null, remedies: ["insecticidal-soap", "neem-oil"] },
  { cropSlug: "chili-pepper", diseaseId: "two-spotted-spider-mite", source: "same_pathogen", plantvillageLabel: null, remedies: ["insecticidal-soap", "neem-oil"] },
  { cropSlug: "eggplant", diseaseId: "verticillium-wilt", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "eggplant", diseaseId: "flea-beetle", source: "curated", plantvillageLabel: null, remedies: ["spinosad", "neem-oil"] },
  { cropSlug: "eggplant", diseaseId: "two-spotted-spider-mite", source: "same_pathogen", plantvillageLabel: null, remedies: ["insecticidal-soap", "neem-oil"] },
  { cropSlug: "potato", diseaseId: "potato-early-blight", source: "plantvillage", plantvillageLabel: "Potato___Early_blight", remedies: copper },
  { cropSlug: "potato", diseaseId: "late-blight", source: "plantvillage", plantvillageLabel: "Potato___Late_blight", remedies: copper },
  { cropSlug: "potato", diseaseId: "potato-scab", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "potato", diseaseId: "colorado-potato-beetle", source: "curated", plantvillageLabel: null, remedies: ["spinosad", "neem-oil"] },
  { cropSlug: "zucchini", diseaseId: "cucurbit-powdery-mildew", source: "plantvillage", plantvillageLabel: "Squash___Powdery_mildew", remedies: mildew },
  { cropSlug: "zucchini", diseaseId: "squash-vine-borer", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "zucchini", diseaseId: "cucumber-beetle", source: "curated", plantvillageLabel: null, remedies: ["spinosad", "kaolin-clay"] },
  { cropSlug: "cucumber", diseaseId: "cucurbit-powdery-mildew", source: "same_pathogen", plantvillageLabel: null, remedies: mildew },
  { cropSlug: "cucumber", diseaseId: "cucurbit-downy-mildew", source: "curated", plantvillageLabel: null, remedies: copper },
  { cropSlug: "cucumber", diseaseId: "cucumber-beetle", source: "curated", plantvillageLabel: null, remedies: ["spinosad", "kaolin-clay"] },
  { cropSlug: "pumpkin", diseaseId: "cucurbit-powdery-mildew", source: "same_pathogen", plantvillageLabel: null, remedies: mildew },
  { cropSlug: "pumpkin", diseaseId: "squash-vine-borer", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "watermelon", diseaseId: "cucurbit-powdery-mildew", source: "same_pathogen", plantvillageLabel: null, remedies: mildew },
  { cropSlug: "watermelon", diseaseId: "watermelon-anthracnose", source: "curated", plantvillageLabel: null, remedies: copper },
  { cropSlug: "watermelon", diseaseId: "cucumber-beetle", source: "curated", plantvillageLabel: null, remedies: ["spinosad", "kaolin-clay"] },
  { cropSlug: "lettuce", diseaseId: "lettuce-downy-mildew", source: "ucipm", plantvillageLabel: null, remedies: copper },
  { cropSlug: "lettuce", diseaseId: "aphids", source: "curated", plantvillageLabel: null, remedies: ["insecticidal-soap"] },
  { cropSlug: "lettuce", diseaseId: "slugs", source: "curated", plantvillageLabel: null, remedies: ["iron-phosphate", "diatomaceous-earth"] },
  { cropSlug: "spinach", diseaseId: "spinach-downy-mildew", source: "curated", plantvillageLabel: null, remedies: copper },
  { cropSlug: "spinach", diseaseId: "leafminer", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "kale", diseaseId: "clubroot", source: "ucipm", plantvillageLabel: null, remedies: none },
  { cropSlug: "kale", diseaseId: "cabbageworm", source: "curated", plantvillageLabel: null, remedies: ["bacillus-thuringiensis"] },
  { cropSlug: "kale", diseaseId: "aphids", source: "curated", plantvillageLabel: null, remedies: ["insecticidal-soap", "neem-oil"] },
  { cropSlug: "kale", diseaseId: "flea-beetle", source: "curated", plantvillageLabel: null, remedies: ["spinosad", "neem-oil"] },
  { cropSlug: "swiss-chard", diseaseId: "cercospora-leaf-spot", source: "curated", plantvillageLabel: null, remedies: copper },
  { cropSlug: "swiss-chard", diseaseId: "leafminer", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "arugula", diseaseId: "clubroot", source: "ucipm", plantvillageLabel: null, remedies: none },
  { cropSlug: "arugula", diseaseId: "flea-beetle", source: "curated", plantvillageLabel: null, remedies: ["spinosad"] },
  { cropSlug: "bok-choy", diseaseId: "clubroot", source: "ucipm", plantvillageLabel: null, remedies: none },
  { cropSlug: "bok-choy", diseaseId: "cabbageworm", source: "curated", plantvillageLabel: null, remedies: ["bacillus-thuringiensis"] },
  { cropSlug: "bok-choy", diseaseId: "flea-beetle", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "carrot", diseaseId: "carrot-leaf-blight", source: "ucipm", plantvillageLabel: null, remedies: copper },
  { cropSlug: "carrot", diseaseId: "carrot-rust-fly", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "radish", diseaseId: "clubroot", source: "ucipm", plantvillageLabel: null, remedies: none },
  { cropSlug: "radish", diseaseId: "flea-beetle", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "beetroot", diseaseId: "cercospora-leaf-spot", source: "curated", plantvillageLabel: null, remedies: copper },
  { cropSlug: "beetroot", diseaseId: "leafminer", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "onion", diseaseId: "onion-downy-mildew", source: "curated", plantvillageLabel: null, remedies: copper },
  { cropSlug: "onion", diseaseId: "onion-fly", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "onion", diseaseId: "thrips", source: "curated", plantvillageLabel: null, remedies: ["insecticidal-soap", "neem-oil"] },
  { cropSlug: "garlic", diseaseId: "allium-rust", source: "curated", plantvillageLabel: null, remedies: ["sulfur"] },
  { cropSlug: "garlic", diseaseId: "allium-white-rot", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "spring-onion", diseaseId: "onion-downy-mildew", source: "ucipm", plantvillageLabel: null, remedies: copper },
  { cropSlug: "spring-onion", diseaseId: "allium-rust", source: "ucipm", plantvillageLabel: null, remedies: ["sulfur"] },
  { cropSlug: "spring-onion", diseaseId: "onion-fly", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "spring-onion", diseaseId: "thrips", source: "curated", plantvillageLabel: null, remedies: ["insecticidal-soap", "neem-oil"] },
  { cropSlug: "bean", diseaseId: "bean-rust", source: "curated", plantvillageLabel: null, remedies: ["sulfur"] },
  { cropSlug: "pea", diseaseId: "pea-powdery-mildew", source: "curated", plantvillageLabel: null, remedies: mildew },
  { cropSlug: "broccoli", diseaseId: "clubroot", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "broccoli", diseaseId: "cabbageworm", source: "curated", plantvillageLabel: null, remedies: ["bacillus-thuringiensis"] },
  { cropSlug: "cabbage", diseaseId: "clubroot", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "cabbage", diseaseId: "cabbageworm", source: "curated", plantvillageLabel: null, remedies: ["bacillus-thuringiensis"] },
  { cropSlug: "cabbage", diseaseId: "aphids", source: "curated", plantvillageLabel: null, remedies: ["insecticidal-soap", "neem-oil"] },
  { cropSlug: "basil", diseaseId: "basil-downy-mildew", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "basil", diseaseId: "basil-fusarium-wilt", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "cilantro", diseaseId: "damping-off", source: "curated", plantvillageLabel: null, remedies: ["trichoderma"] },
  { cropSlug: "mint", diseaseId: "mint-rust", source: "curated", plantvillageLabel: null, remedies: ["sulfur"] },
  { cropSlug: "rosemary", diseaseId: "rosemary-powdery-mildew", source: "curated", plantvillageLabel: null, remedies: mildew },
  { cropSlug: "strawberry", diseaseId: "strawberry-leaf-scorch", source: "plantvillage", plantvillageLabel: "Strawberry___Leaf_scorch", remedies: copper },
  { cropSlug: "strawberry", diseaseId: "gray-mold", source: "curated", plantvillageLabel: null, remedies: none },
  { cropSlug: "strawberry", diseaseId: "strawberry-powdery-mildew", source: "curated", plantvillageLabel: null, remedies: mildew },
  { cropSlug: "strawberry", diseaseId: "verticillium-wilt", source: "curated", plantvillageLabel: null, remedies: none },
];
