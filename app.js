const VERSION_ACTUAL = '3.6.7';
if (window.location.hash) history.replaceState(null, null, window.location.pathname + window.location.search);

function escaparHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const CATEGORIAS_MAESTRA = [
    { key: 'Fruta', tab: 1, icon: 'fa-apple-whole', color: 'f', i18n: 'cat_fruit', zona: 'zone_entrance' },
    { key: 'Verdura', tab: 1, icon: 'fa-carrot', color: 'f', i18n: 'cat_veg', zona: 'zone_entrance' },
    { key: 'Carne', tab: 1, icon: 'fa-drumstick-bite', color: 'c', i18n: 'cat_meat', zona: 'zone_cold' },
    { key: 'Pescado', tab: 1, icon: 'fa-fish', color: 'l', i18n: 'cat_fish', zona: 'zone_cold' },
    { key: 'Leche', tab: 1, icon: 'fa-droplet', color: 'l', i18n: 'cat_milk', zona: 'zone_cold' },
    { key: 'Yogures', tab: 1, icon: 'fa-ice-cream', color: 'l', i18n: 'cat_dairy', zona: 'zone_cold' },
    { key: 'Embutido', tab: 1, icon: 'fa-bacon', color: 'c', i18n: 'cat_coldcuts', zona: 'zone_cold' },
    { key: 'Pan', tab: 1, icon: 'fa-bread-slice', color: 'd', i18n: 'cat_bread', zona: 'zone_entrance' },
    { key: 'Pasta/Arroz', tab: 1, icon: 'fa-box', color: 'd', i18n: 'cat_pantry', zona: 'zone_dry' },
    { key: 'Huevos', tab: 1, icon: 'fa-egg', color: 'd', i18n: 'cat_eggs', zona: 'zone_cold' },
    { key: 'Aceite', tab: 2, icon: 'fa-oil-can', color: 'd', i18n: 'cat_oils', zona: 'zone_dry' },
    { key: 'Conservas', tab: 2, icon: 'fa-jar', color: 'd', i18n: 'cat_canned', zona: 'zone_dry' },
    { key: 'Café', tab: 2, icon: 'fa-mug-hot', color: 'd', i18n: 'cat_coffee', zona: 'zone_dry' },
    { key: 'Bebidas', tab: 2, icon: 'fa-bottle-water', color: 'l', i18n: 'cat_drinks', zona: 'zone_dry' },
    { key: 'Dulces', tab: 2, icon: 'fa-cookie', color: 'c', i18n: 'cat_snacks', zona: 'zone_dry' },
    { key: 'Congelado', tab: 2, icon: 'fa-snowflake', color: 'l', i18n: 'cat_frozen', zona: 'zone_checkout' },
    { key: 'Limpieza', tab: 2, icon: 'fa-soap', color: 'h', i18n: 'cat_cleaning', zona: 'zone_home' },
    { key: 'Aseo', tab: 2, icon: 'fa-pump-soap', color: 'h', i18n: 'cat_hygiene', zona: 'zone_home' },
    { key: 'Papel/Varios', tab: 2, icon: 'fa-toilet-paper', color: 'h', i18n: 'cat_paper', zona: 'zone_home' },
    { key: 'Mascotas', tab: 2, icon: 'fa-dog', color: 'h', i18n: 'cat_pets', zona: 'zone_home' }
];

const ZONAS_PASILLOS_ORDEN = [
    { id: 'zone_entrance', cats: ['Fruta', 'Verdura', 'Pan'] },
    { id: 'zone_dry', cats: ['Conservas', 'Pasta/Arroz', 'Aceite', 'Café', 'Dulces', 'Bebidas'] },
    { id: 'zone_cold', cats: ['Carne', 'Pescado', 'Leche', 'Yogures', 'Embutido', 'Huevos'] },
    { id: 'zone_home', cats: ['Limpieza', 'Aseo', 'Papel/Varios', 'Mascotas'] },
    { id: 'zone_checkout', cats: ['Congelado'] }
];

const MAX_SUPERMERCADOS = 5;
let misSupermercados = ['Mercadona', 'Lidl', 'Carrefour'];
let supermercadoFiltro = 'Mercadona';
try {
    const preFiltro = localStorage.getItem('supermart_super_filtro');
    if (preFiltro && preFiltro.trim() !== '' && preFiltro !== 'ALL') supermercadoFiltro = preFiltro.trim();
} catch (e) {}
let tarjetasSupermercados = {};
let ubicacionesSupermercados = {};
let superDestinoFotoTarjeta = '';
let productoPendienteDuplicado = null;
let itemsPegadosDetectados = [];
let streamCamaraVivo = null;
let accionPendienteRecordatorio = null;
let destinoPegadoPendiente = 'carro';
const RADIO_DETECCION_SUPER_M = 110;

const ordenCategoriasPasillos = ['Fruta', 'Verdura', 'Pan', 'Conservas', 'Pasta/Arroz', 'Aceite', 'Café', 'Dulces', 'Bebidas', 'Carne', 'Pescado', 'Leche', 'Yogures', 'Embutido', 'Huevos', 'Limpieza', 'Aseo', 'Papel/Varios', 'Mascotas', 'Congelado', 'Ajuste'];
const mapaCategoriasI18n = {};
CATEGORIAS_MAESTRA.forEach(c => { mapaCategoriasI18n[c.key] = c.i18n; });

const mapaNombresBaseProductos = {
    'manzanas': 'prod_apples', 'apples': 'prod_apples', 'pommes': 'prod_apples', 'mele': 'prod_apples', 'äpfel': 'prod_apples', 'maçãs': 'prod_apples', 'pomes': 'prod_apples',
    'plátanos': 'prod_bananas', 'platanos': 'prod_bananas', 'bananas': 'prod_bananas', 'bananes': 'prod_bananas', 'banane': 'prod_bananas', 'bananen': 'prod_bananas', 'plàtans': 'prod_bananas',
    'tomates': 'prod_tomatoes', 'tomatoes': 'prod_tomatoes', 'pomodori': 'prod_tomatoes', 'tomaten': 'prod_tomatoes', 'tomàquets': 'prod_tomatoes',
    'lechuga': 'prod_lettuce', 'lettuce': 'prod_lettuce', 'laitue': 'prod_lettuce', 'lattuga': 'prod_lettuce', 'salat': 'prod_lettuce', 'alface': 'prod_lettuce', 'enciam': 'prod_lettuce',
    'pechuga pollo': 'prod_chicken_breast', 'chicken breast': 'prod_chicken_breast', 'blanc de poulet': 'prod_chicken_breast', 'petto di pollo': 'prod_chicken_breast', 'hähnchenbrust': 'prod_chicken_breast', 'peito de frango': 'prod_chicken_breast', 'pit de pollastre': 'prod_chicken_breast',
    'carne picada': 'prod_minced_meat', 'minced meat': 'prod_minced_meat', 'viande hachée': 'prod_minced_meat', 'carne macinata': 'prod_minced_meat', 'hackfleisch': 'prod_minced_meat', 'carn picada': 'prod_minced_meat',
    'detergente': 'prod_detergent', 'laundry detergent': 'prod_detergent', 'lessive': 'prod_detergent', 'detersivo': 'prod_detergent', 'waschmittel': 'prod_detergent', 'detergent': 'prod_detergent',
    'fregasuelos': 'prod_floor_cleaner', 'floor cleaner': 'prod_floor_cleaner', 'nettoyant sol': 'prod_floor_cleaner', 'lavapavimenti': 'prod_floor_cleaner', 'bodenreiniger': 'prod_floor_cleaner', 'detergente de chão': 'prod_floor_cleaner', 'fregaterres': 'prod_floor_cleaner',
    'pack leche 6l': 'prod_pack_milk', 'milk pack 6l': 'prod_pack_milk', 'pack de lait 6l': 'prod_pack_milk', 'confezione latte 6l': 'prod_pack_milk', 'milch 6l pack': 'prod_pack_milk', 'pack de leite 6l': 'prod_pack_milk', 'pack llet 6l': 'prod_pack_milk',
    'litro leche': 'prod_liter_milk', 'liter milk': 'prod_liter_milk', 'litre de lait': 'prod_liter_milk', 'litro di latte': 'prod_liter_milk', 'liter milch': 'prod_liter_milk', 'litro de leite': 'prod_liter_milk', 'llitre llet': 'prod_liter_milk',
    'lentejas bote': 'prod_lentils_can', 'canned lentils': 'prod_lentils_can', 'lentilles en boîte': 'prod_lentils_can', 'lenticchie in scatola': 'prod_lentils_can', 'linsen dose': 'prod_lentils_can', 'lentilhas em lata': 'prod_lentils_can', 'llenties de pot': 'prod_lentils_can',
    'garbanzos': 'prod_chickpeas', 'chickpeas': 'prod_chickpeas', 'pois chiches': 'prod_chickpeas', 'ceci': 'prod_chickpeas', 'kichererbsen': 'prod_chickpeas', 'grão de bico': 'prod_chickpeas', 'cigrons': 'prod_chickpeas',
    'aceitunas bote': 'prod_olives_can', 'canned olives': 'prod_olives_can', 'olives en boîte': 'prod_olives_can', 'olive in vaso': 'prod_olives_can', 'oliven glas': 'prod_olives_can', 'azeitonas em frasco': 'prod_olives_can', 'olives de pot': 'prod_olives_can',
    'lata atún': 'prod_tuna_can', 'lata atun': 'prod_tuna_can', 'canned tuna': 'prod_tuna_can', 'thon en boîte': 'prod_tuna_can', 'tonno in scatola': 'prod_tuna_can', 'thunfisch dose': 'prod_tuna_can', 'atum em lata': 'prod_tuna_can', 'tonyina en llauna': 'prod_tuna_can'
};

const mapaOcrLang = { es: 'spa', en: 'eng', fr: 'fra', it: 'ita', de: 'deu', pt: 'por', ca: 'cat' };

const diccionarioSmartCategorias = {
    'Fruta': ['manzana', 'platano', 'banana', 'naranja', 'pera', 'fresa', 'limon', 'uva', 'kiwi', 'mora', 'arandano', 'cereza', 'sandia', 'melon', 'melocoton', 'albaricoque', 'ciruela', 'mandarina', 'aguacate', 'pina', 'mango', 'frutas rojas', 'apple', 'orange', 'pear', 'strawberry', 'lemon', 'grape', 'watermelon', 'peach', 'plum', 'avocado', 'pineapple', 'pomme', 'banane', 'poire', 'fraise', 'citron', 'raisin', 'mela', 'arancia', 'fragola', 'limone', 'apfel', 'birne', 'erdbeere', 'zitrone', 'maçã', 'laranja', 'morango', 'poma', 'taronja', 'maduixa', 'llimona'],
    'Verdura': ['tomate', 'lechuga', 'zanahoria', 'cebolla', 'ajo', 'patata', 'batata', 'boniato', 'pimiento', 'pepino', 'calabacin', 'berenjena', 'espinaca', 'brocoli', 'broc', 'coliflor', 'judia', 'puerro', 'champinon', 'seta', 'calabaza', 'perejil', 'cilantro', 'albahaca', 'hierbabuena', 'romero', 'tomillo', 'oregano', 'apio', 'acelga', 'rabano', 'esparrago', 'alcachofa', 'repollo', 'col', 'tomato', 'lettuce', 'carrot', 'onion', 'garlic', 'potato', 'pepper', 'cucumber', 'zucchini', 'eggplant', 'spinach', 'broccoli', 'mushroom', 'parsley', 'cilantro', 'basil', 'laitue', 'carotte', 'oignon', 'ail', 'persil', 'pomodoro', 'lattuga', 'carota', 'cipolla', 'prezzemolo', 'tomaten', 'salat', 'karotte', 'zwiebel', 'petersilie', 'alface', 'cenoura', 'cebola', 'salsa', 'tomàquet', 'enciam', 'pastanaga', 'ceba', 'julivert'],
    'Carne': ['pollo', 'pechuga', 'nuggets', 'carne', 'ternera', 'cerdo', 'pavo', 'hamburguesa', 'albondiga', 'solomillo', 'lomo', 'costilla', 'secreto', 'picada', 'chuleton', 'chuleta', 'salchicha', 'chicken', 'beef', 'pork', 'turkey', 'meat', 'sausage', 'steak', 'burger', 'poulet', 'boeuf', 'porc', 'viande', 'manzo', 'maiale', 'salsiccia', 'hähnchen', 'rind', 'schwein', 'fleisch', 'wurst', 'frango', 'vaca', 'pollastre', 'vedella', 'carn'],
    'Pescado': ['pescado', 'salmon', 'lubina', 'dorada', 'merluza', 'fte merluza', 'bacalao', 'atun fresco', 'calamar', 'gamba', 'langostino', 'pulpo', 'sepia', 'almeja', 'mejillon', 'sardina', 'fish', 'shrimp', 'cod', 'tuna', 'seafood', 'hake', 'poisson', 'saumon', 'crevette', 'pesce', 'salmone', 'tonno', 'fisch', 'lachs', 'peixe', 'salmão', 'peix', 'salmó', 'lluç'],
    'Leche': ['leche', 'batido', 'horchata', 'bebida avena', 'bebida soja', 'bebida almendra', 'bebida arandanos', 'bebida vegetal', 'milk', 'oat milk', 'soy milk', 'lait', 'latte', 'milch', 'leite', 'llet'],
    'Yogures': ['mantequilla', 'margarina', 'yogur', 'yogurt', 'lcasei', 'actimel', 'queso', 'quesito', 'lonchas cremoso', 'mahon', 'cuajada', 'nata', 'natilla', 'natillas', 'flan', 'kefir', 'requeson', 'mozzarella', 'parmesano', 'butter', 'cheese', 'cream', 'beurre', 'yaourt', 'fromage', 'burro', 'formaggio', 'joghurt', 'käse', 'manteiga', 'iogurte', 'queijo', 'mantega', 'iogurt', 'formatge'],
    'Embutido': ['jamon', 'serrano', 'york', 'chorizo', 'salchichon', 'lomo embuchado', 'mortadela', 'pate', 'pavo lonchas', 'p. pav', 'bacon', 'tocino', 'sobrasada', 'fuet', 'chistorra', 'ham', 'salami', 'jambon', 'prosciutto', 'schinken', 'presunto', 'pernil', 'xoriço'],
    'Pan': ['pan', 'barra', 'baguette', 'croissant', 'bollo', 'magdalena', 'bizcocho', 'pan de molde', 'pan tost', 'pan viena', 'bocadillos', 'tostada', 'donut', 'ensaimada', 'hojaldre', 'levadura', 'tortillas mexicanas', 'bread', 'toast', 'cake', 'pain', 'brioche', 'pane', 'brot', 'brötchen', 'pão', 'pa', 'brioix'],
    'Pasta/Arroz': ['pasta', 'macarrones', 'espaguetis', 'tallarines', 'penne', 'nidos', 'lasana', 'arroz', 'basmati', 'lenteja', 'lentejas', 'garbanzos', 'alubias', 'habas', 'harina', 'cuscus', 'quinoa', 'fideos', 'sal', 'azucar', 'especias', 'pimenton', 'pimienta', 'comino', 'curry', 'canela', 'rice', 'lentils', 'chickpeas', 'beans', 'flour', 'spaghetti', 'noodles', 'salt', 'sugar', 'spice', 'pates', 'riz', 'lentilles', 'farine', 'sel', 'sucre', 'riso', 'lenticchie', 'nudeln', 'reis', 'linsen', 'massa', 'feijão', 'macarrons', 'arròs', 'llenties', 'cigrons'],
    'Huevos': ['huevo', 'huevos', 'claras', 'huevina', 'egg', 'eggs', 'oeuf', 'oeufs', 'uovo', 'uova', 'ei', 'eier', 'ovo', 'ovos', 'ou', 'ous'],
    'Aceite': ['aceite', 'oliva', 'girasol', 'vinagre', 'oil', 'olive oil', 'vinegar', 'huile', 'vinaigre', 'olio', 'aceto', 'öl', 'essig', 'azeite', 'óleo', 'oli'],
    'Conservas': ['aceitunas', 'atun', 'bonito', 'sardinitas', 'maiz', 'esparragos', 'tomate frito', 'tomate triturado', 'tom. receta', 'ketchup', 'pepinillos', 'alcaparras', 'preparado de coco', 'tortilla pat', 'rollito primavera', 'olives', 'canned', 'corn', 'pickles', 'conserve', 'lata', 'conserva'],
    'Café': ['cafe', 'cacao', 'colacao', 'nesquik', 'infusion', 'te', 'manzanilla', 'menta', 'coffee', 'cocoa', 'tea', 'espresso', 'the', 'caffe', 'kaffee', 'kakao', 'chá', 'cafè'],
    'Bebidas': ['agua', 'refresco', 'cocacola', 'fanta', 'sprite', 'zumo', 'antiox', 'cerveza', 'vino', 'tinto', 'blanco', 'gaseosa', 'tonica', 'energetica', 'water', 'juice', 'beer', 'wine', 'soda', 'eau', 'jus', 'biere', 'vin', 'acqua', 'succo', 'birra', 'wasser', 'saft', 'bier', 'água', 'sumo', 'cerveja', 'aigua', 'suc', 'cervesa'],
    'Dulces': ['galleta', 'galletas', 'gall.', 'maria integral', 'rebuenas', 'crackers', 'chocolate', 'bombones', 'patatas fritas', 'pipas', 'frutos secos', 'almendra', 'almendras', 'anacardo', 'avellanas', 'palomitas', 'chuches', 'caramelos', 'cookies', 'biscuits', 'chips', 'nuts', 'candy', 'chocolat', 'cioccolato', 'kekse', 'schokolade', 'bolachas', 'galetes', 'xocolata'],
    'Congelado': ['hielo', 'helado', 'minibombon', 'bombon almendrad', 'pizza congelada', 'croquetas', 'patatas congeladas', 'pescado congelado', 'verdura congelada', 'churros congelados', 'ice', 'ice cream', 'frozen', 'pizza', 'glace', 'surgele', 'ghiaccio', 'gelato', 'eis', 'tiefkühl', 'gelo', 'gelado', 'gelat', 'congelat'],
    'Limpieza': ['detergente', 'suavizante', 'fregasuelos', 'lavavajillas', 'lavaplatos', 'fairy', 'lejia', 'amoniaco', 'limpiahogares', 'desengrasante', 'quitagrasas', 'fregona', 'estropajo', 'bayeta', 'detergent', 'bleach', 'cleaner', 'sponge', 'softener', 'lessive', 'javel', 'detersivo', 'waschmittel', 'lixívia', 'fregaterres', 'lleixiu'],
    'Aseo': ['champu', 'gel', 'lactovit', 'jabon', 'pasta de dientes', 'dentifrico', 'cepillo suave', 'cepillo dental', 'desodorante', 'crema', 'colonia', 'perfume', 'cuchilla', 'espuma afeitar', 'shampoo', 'soap', 'toothpaste', 'deodorant', 'shampoing', 'savon', 'sapone', 'seife', 'champô', 'xampú', 'sabó'],
    'Papel/Varios': ['papel higienico', 'papel cocina', 'servilletas', 'papel aluminio', 'film transparente', 'bolsas basura', 'velas', 'cerillas', 'toilet paper', 'napkins', 'trash bags', 'kitchen roll', 'foil', 'papier toilette', 'carta igienica', 'toilettenpapier', 'papel higiénico', 'paper higiènic'],
    'Mascotas': ['pienso', 'comida perro', 'comida gato', 'arena gato', 'snack perro', 'lata perro', 'lata gato', 'dog food', 'cat food', 'pet', 'cat litter', 'croquettes', 'hundefutter', 'ração', 'pinso']
};

const i18n = {
    es: {
        btn_cart: "Carro", search_ph: "🔍 Escribe producto (ej. perejil, tomate)...", app_heading: "Gasto Familiar",
        tab_food: "ALIMENTACIÓN", tab_home: "HOGAR Y VARIOS", all_supers: "Supermercado",
        whats_new_title: "Novedades SuperMart v3.6.7", whats_new_sub: "Todas tus herramientas intactas + mejoras rápidas en tienda:",
        whats_new_1: "🏠 <strong>Botón «En casa» en Frecuentes:</strong> Reemplaza al botón de mover categoría (que sigue dentro del Lápiz). Al pulsarlo, marca el producto en verde como disponible en casa y lo saca automáticamente del carro si estaba añadido.",
        whats_new_2: "📌 <strong>Importar a Frecuentes desde el Historial:</strong> Guarda en un toque todos los productos nuevos de cualquier compra pagada en su categoría correspondiente sin duplicar los que ya tenías.",
        whats_new_3: "📷 <strong>Subir foto de tickets y WhatsApp:</strong> Lee precios unitarios, une productos a peso (kg) y reenvía tickets guardados por WhatsApp.",
        whats_new_btn: "¡Genial, gracias!", cart_progress_lbl: "En cesta física:", btn_add_cart_short: "+ Carro",
        dup_freq_warn: "⚠️ «{prod}» ya está guardado en esta lista de frecuentes.",
        btn_share_whatsapp_short: "Compartir WhatsApp",
        btn_import_hist_freq: "Importar a Frecuentes",
        hist_import_added: "📌 {count} nuevos importados a Frecuentes ({super})",
        hist_import_all_exist: "ℹ️ Todos los productos de este ticket ya están en Frecuentes.",
        rem_super_title: "Confirmar Supermercado", rem_super_select_lbl: "¿En qué supermercado quieres registrar esto?",
        rem_super_confirm_btn: "Confirmar y Registrar",
        rem_super_msg_single: "Vas a registrar <strong>{prod}</strong> ({precio}) en <strong>{super}</strong>. Revísalo antes de guardar para no apuntarlo en otro supermercado.",
        rem_super_msg_batch: "Vas a registrar <strong>{count} productos</strong> en <strong>{super}</strong>. Comprueba el supermercado elegido antes de guardar.",
        btn_paste_ticket_alt: "¿Ticket por Email o WhatsApp? Pegar texto aquí", paste_modal_title: "Pegar Lista o Ticket Digital",
        paste_modal_desc: "Pega aquí una lista de WhatsApp (ej. <i>leche, pan, tomates</i>) o el texto de un ticket digital recibido por email o WhatsApp. SuperMart detecta precios y categorías automáticamente:",
        paste_textarea_ph: "Ej.\nLeche entera, pan, tomates\no pega aquí tu ticket digital con precios...",
        btn_paste_clip: "📋 Pegar del portapapeles", btn_analyze_text: "🔍 Detectar productos",
        btn_import_to_cart: "🛒 Añadir al Carro Ahora", btn_import_to_freq: "📌 Guardar en Frecuentes (Ticket Digital)",
        paste_empty_warn: "Pega o escribe algún producto primero", cat_switch_lbl: "Categoría:",
        cat_fruit: "Fruta", cat_veg: "Verdura", cat_meat: "Carnicería", cat_fish: "Pescadería", cat_milk: "Leche", cat_dairy: "Lácteos", cat_coldcuts: "Embutidos", cat_bread: "Pan/Bollería", cat_pantry: "Legumbres/Pasta/Arroz", cat_eggs: "Huevos",
        cat_oils: "Aceites", cat_canned: "Conservas/Aceitunas", cat_coffee: "Café/Cacao", cat_drinks: "Bebidas", cat_snacks: "Dulces/Snacks", cat_frozen: "Congelados", cat_cleaning: "Limpieza", cat_hygiene: "Higiene", cat_paper: "Papel/Varios", cat_pets: "Mascotas",
        btn_pay: "PAGAR", pay_modal_title: "💳 Finalizar y Guardar Compra", pay_modal_sub: "¿En qué supermercado has comprado?", btn_confirm_save: "Guardar Ticket",
        btn_show_loyalty_pay: "Enseñar Tarjeta de Puntos / Descuentos en Caja", loyalty_modal_title: "💳 Tarjetas de Supermercado", loyalty_empty: "Aún no tienes tarjetas guardadas.",
        loyalty_tip_box: "💡 Enseña el código al lector de caja. Pulsa abajo para cambiar o subir foto de la tarjeta:",
        btn_upload_card: "📸 Foto / Captura de Tarjeta", btn_delete_card: "🗑️ Borrar Tarjeta", btn_back_cards: "← Ver Todas las Tarjetas", card_saved_ok: "💳 ¡Tarjeta guardada lista para caja!",
        dup_cart_title: "Ya está en el carro", dup_cart_msg: "Ya tienes <strong>{prod}</strong> ({qty} uds) en el carro. ¿Quieres añadir <strong>{add} uds</strong> más?", btn_add_anyway: "+ Añadir igual",
        move_cat_title: "Cambiar de Categoría", move_cat_sub: "Elige la categoría correcta:", btn_move_now: "Mover Aquí", moved_cat_toast: "📂 Movido a {cat}",
        geo_locating: "📍 Localizando supermercado por GPS...", geo_detected_ok: "📍 Detectado por GPS: {super} ({dist}m)",
        geo_doubt_multi: "⚠️ Hay {count} súpers cerca. Elige o escribe cuál es:", geo_unknown_place: "📍 Lugar nuevo: elige o escribe el supermercado", geo_saved_here: "📍 Ubicación GPS guardada para {super}",
        cafe_title: "☕ Apoyar el proyecto", cafe_desc: "<strong>SuperMart</strong> es una aplicación gratuita y sin anuncios.<br><br>Si te ayuda en tu día a día y deseas colaborar con su mantenimiento, puedes hacerlo mediante <strong>tarjeta, Google Pay o PayPal</strong>.",
        pay_revolut: "💳 Tarjeta o Google Pay (Revolut)", pay_paypal: "🅿️ PayPal", btn_buy_coffee_subtle: "Apoyar el proyecto",
        tut_title: "📖 Cómo usar SuperMart v3.6.7", tut_step1_b: "Apunta en segundos:", tut_step1: "Elige tu supermercado arriba (cada uno tiene su propio carro independiente) y añade desde el buscador o pegando tu lista 📋.",
        tut_step2_b: "En el súper:", tut_step2: "Toca el botón <b>🛒</b> arriba para ver el carro de ese súper por pasillos, marcar productos cogidos y ajustar precios o cantidades.",
        tut_step3_scan_b: "🖼️ Subir foto y 💳 Tarjetas:", tut_step3_scan: "Toca 💳 en la barra superior para enseñar tu tarjeta en caja, y usa el botón flotante para subir fotos de tus tickets.",
        tut_step3_b: "Control de gasto:", tut_step3: "El semáforo superior te avisará en verde, amarillo y rojo según te acerques a tu presupuesto.",
        tut_step4_b: "Al terminar:", tut_step4: "Pulsa <b>PAGAR</b>: detectará por GPS tu supermercado y guardará la compra en tu historial, donde podrás importarla a Frecuentes sin duplicados.",
        btn_understood: "¡Entendido!", calc_title: "🧮 Calculadora & Ofertas", calc_use: "📋 Usar", offer_title: "⚖️ Calculador de Oferta / Peso:", price_label: "Precio:", grams_label: "Gramos:", units_label: "Uds:",
        frequents_sub: "⚡ Productos Frecuentes (🏠 En casa | ✏️ Editar):", add_product_sub: "📝 Apuntar Producto (0.00€ si no sabes precio):",
        name_ph: "Producto...", price_ph: "Precio € (0.00)", btn_save_list: "Guardar en Lista",
        edit_prod_title: "✏️ Editar Producto", edit_prod_name: "Nombre del producto:", edit_prod_price: "Precio (€):", edit_prod_cat: "Categoría:", edit_prod_super: "Supermercado asignado:", btn_save: "Guardar",
        cart_title: "🛒 Productos en el Carro", btn_share_cart: "Compartir Lista por WhatsApp", hist_title: "📜 Historial de Compras",
        settings_title: "⚙️ Configuración", supers_manage_title: "🏪 Mis Supermercados, Tarjetas y GPS (Máx. 5):", super_name_ph: "Ej. Mercadona, Lidl...", btn_add_short: "Añadir",
        lang_select_label: "🌐 Idioma de la Aplicación:", budget_limit_label: "Límite de Presupuesto (€):",
        btn_save_limit: "Guardar Límite", btn_view_hist: "📜 Ver Historial de Compras Guardadas", danger_zone: "⚠️ ZONA DE PELIGRO", btn_clear_hist: "Borrar Historial Completo",
        switch_aisles_label: "🛒 Ordenar por Pasillos / Zonas:", sync_title: "📱 Sincronización y Clave Compartida:",
        sync_share_warning: "ℹ️ Misma clave = lista compartida entre ambos móviles. Si editáis a la vez o sin conexión, el último guardado puede pisar un cambio simultáneo.",
        btn_copy_key: "Copiar Clave", btn_link_device: "Vincular Móvil", btn_unlink_device: "Desvincular Dispositivo",
        link_modal_desc: "Pega la clave (usr_...) del dispositivo principal. Los datos de este móvil se enlazarán a la lista compartida.", btn_link_now: "Vincular Ahora",
        zone_entrance: "Zona 1: Entrada y Frescos", zone_dry: "Zona 2: Pasillos Secos (Despensa)", zone_cold: "Zona 3: Murales de Frío & Carnes", zone_home: "Zona 4: Droguería y Cuidado Personal", zone_checkout: "Zona 5: Salida & Congelados",
        scanner_title: "Subir Foto de Ticket", scanner_sub: "Sube una foto o captura de tu ticket. Si es largo, añádelo por tramos.",
        scanner_super_label: "🏪 Asignar productos a supermercado:", btn_open_camera: "Subir Foto", btn_open_gallery: "Subir Foto", btn_snap_photo: "Hacer Foto",
        btn_photo_ticket: "Subir Foto de Ticket", photo_tip: "Enfoca bien los nombres y precios del ticket", ocr_local_tip: "Procesando localmente en tu móvil",
        acc_items_title: "Productos Acumulados:", btn_add_more_photos: "Subir otra foto del ticket", btn_cancel: "Cancelar", btn_import_app: "¡Importar A la App!",
        in_cart_badge: "en carro:", general_super: "Respaldo / General", no_frequents: "No hay productos frecuentes aún.",
        no_prod_super_msg: "No hay productos guardados para este supermercado en esta categoría.",
        search_view_btn: "Ver", search_open_btn: "Abrir", search_not_found: "No está en frecuentes. Pulsa + Carro para añadirlo directo.",
        ocr_analyzing: "Analizando...", ocr_no_prices: "No se reconocieron precios claros en esta foto.", ocr_read_error: "Error al leer imagen, intenta enfocar mejor",
        last_purchase_lbl: "Última compra", tap_view_list: "Toca para ver la lista", no_recent_purchases: "Sin compras recientes guardadas.",
        month_spent_lbl: "Gasto acumulado este mes", cart_empty_msg: "El carro está vacío.", no_saved_history: "No hay compras guardadas en el historial.",
        btn_reorder: "Volver a comprar", saved_history_toast: "¡Compra guardada en historial!",
        prod_apples: "Manzanas", prod_bananas: "Plátanos", prod_tomatoes: "Tomates", prod_lettuce: "Lechuga",
        prod_chicken_breast: "Pechuga Pollo", prod_minced_meat: "Carne Picada", prod_detergent: "Detergente",
        prod_floor_cleaner: "Fregasuelos", prod_pack_milk: "Pack Leche 6L", prod_liter_milk: "Litro Leche",
        prod_lentils_can: "Lentejas Bote", prod_chickpeas: "Garbanzos", prod_olives_can: "Aceitunas Bote", prod_tuna_can: "Lata Atún"
    },
    en: {
        btn_cart: "Cart", search_ph: "🔍 Type product (e.g. parsley, tomato)...", app_heading: "Family Expenses",
        tab_food: "FOOD", tab_home: "HOME & MORE", all_supers: "Supermarket",
        whats_new_title: "What's New in SuperMart v3.6.7", whats_new_sub: "All your tools intact + quick in-store improvements:",
        whats_new_1: "🏠 <strong>«At home» button in Frequent Items:</strong> Replaces the move-category button (still inside the Pencil edit). Tapping it highlights the item in green as in stock at home and removes it from the cart automatically.",
        whats_new_2: "📌 <strong>Import to Frequent Items from History:</strong> Save all new items from any checked-out receipt into their right category in one tap without duplicates.",
        whats_new_3: "📷 <strong>Upload receipt photo & WhatsApp:</strong> Reads unit prices, merges weighted items (kg), and forwards saved receipts via WhatsApp.",
        whats_new_btn: "Awesome, thanks!", cart_progress_lbl: "In physical basket:", btn_add_cart_short: "+ Cart",
        dup_freq_warn: "⚠️ «{prod}» is already saved in this frequent list.",
        btn_share_whatsapp_short: "Share WhatsApp",
        btn_import_hist_freq: "Import to Frequent",
        hist_import_added: "📌 {count} new items imported to Frequent ({super})",
        hist_import_all_exist: "ℹ️ All items from this receipt are already in Frequent.",
        rem_super_title: "Confirm Supermarket", rem_super_select_lbl: "Which supermarket should this be registered in?",
        rem_super_confirm_btn: "Confirm & Save",
        rem_super_msg_single: "You are about to register <strong>{prod}</strong> ({precio}) in <strong>{super}</strong>. Check it first so it isn't saved under the wrong store.",
        rem_super_msg_batch: "You are about to register <strong>{count} items</strong> in <strong>{super}</strong>. Confirm the store before saving.",
        btn_paste_ticket_alt: "Email or WhatsApp receipt? Paste text here", paste_modal_title: "Paste List or Digital Receipt",
        paste_modal_desc: "Paste a WhatsApp list (e.g. <i>milk, bread, tomatoes</i>) or a digital receipt text from email/WhatsApp. Prices and categories are detected automatically:",
        paste_textarea_ph: "e.g.\nMilk, bread, tomatoes\nor paste your digital receipt with prices...",
        btn_paste_clip: "📋 Paste from clipboard", btn_analyze_text: "🔍 Detect items",
        btn_import_to_cart: "🛒 Add to Cart Now", btn_import_to_freq: "📌 Save to Frequent Items (Digital Receipt)",
        paste_empty_warn: "Paste or type some items first", cat_switch_lbl: "Category:",
        cat_fruit: "Fruit", cat_veg: "Vegetables", cat_meat: "Butcher", cat_fish: "Fish Market", cat_milk: "Milk", cat_dairy: "Dairy", cat_coldcuts: "Cold Cuts", cat_bread: "Bread/Bakery", cat_pantry: "Pasta/Rice/Beans", cat_eggs: "Eggs",
        cat_oils: "Oils", cat_canned: "Canned Goods", cat_coffee: "Coffee/Cocoa", cat_drinks: "Drinks", cat_snacks: "Snacks/Sweets", cat_frozen: "Frozen Food", cat_cleaning: "Cleaning", cat_hygiene: "Hygiene", cat_paper: "Paper/Misc", cat_pets: "Pets",
        btn_pay: "CHECKOUT", pay_modal_title: "💳 Finish & Save Purchase", pay_modal_sub: "Which supermarket did you shop at?", btn_confirm_save: "Save Receipt",
        btn_show_loyalty_pay: "Show Loyalty / Points Card at Checkout", loyalty_modal_title: "💳 Supermarket Loyalty Cards", loyalty_empty: "No loyalty cards saved yet.",
        loyalty_tip_box: "💡 Show barcode to cashier scanner. Tap below to upload or change card photo:",
        btn_upload_card: "📸 Photo / Screenshot of Card", btn_delete_card: "🗑️ Delete Card", btn_back_cards: "← View All Cards", card_saved_ok: "💳 Loyalty card saved for checkout!",
        dup_cart_title: "Already in cart", dup_cart_msg: "You already have <strong>{prod}</strong> ({qty} pcs) in your cart. Add <strong>{add} more</strong>?", btn_add_anyway: "+ Add anyway",
        move_cat_title: "Change Category", move_cat_sub: "Select the right category:", btn_move_now: "Move Here", moved_cat_toast: "📂 Moved to {cat}",
        geo_locating: "📍 Locating supermarket via GPS...", geo_detected_ok: "📍 Detected via GPS: {super} ({dist}m)",
        geo_doubt_multi: "⚠️ {count} stores nearby. Pick or type which one:", geo_unknown_place: "📍 New spot: pick or type supermarket name", geo_saved_here: "📍 GPS location saved for {super}",
        cafe_title: "☕ Support the project", cafe_desc: "<strong>SuperMart</strong> is 100% free with no ads.<br><br>If it helps you in your daily shopping, you can support maintenance via card, Google Pay or PayPal.",
        pay_revolut: "💳 Card or Google Pay (Revolut)", pay_paypal: "🅿️ PayPal", btn_buy_coffee_subtle: "Support the project",
        tut_title: "📖 How to use SuperMart v3.6.7", tut_step1_b: "Add in seconds:", tut_step1: "Pick your supermarket at the top (each has its own separate cart) and add from search or paste your WhatsApp list 📋.",
        tut_step2_b: "At the store:", tut_step2: "Tap <b>🛒</b> at the top to view that store's cart by aisles, check off items, and adjust prices or quantities.",
        tut_step3_scan_b: "🖼️ Upload Photo & 💳 Cards:", tut_step3_scan: "Tap 💳 on the top bar to show your loyalty card at checkout, and use the floating button to upload receipt photos.",
        tut_step3_b: "Budget control:", tut_step3: "Top bar changes color as you spend.", tut_step4_b: "At checkout:", tut_step4: "Tap <b>CHECKOUT</b>: GPS auto-detects your supermarket and saves the receipt, where you can import new items to Frequent.",
        btn_understood: "Got it!", calc_title: "🧮 Calculator", calc_use: "📋 Use", offer_title: "⚖️ Offer / Weight Calculator:", price_label: "Price:", grams_label: "Grams:", units_label: "Qty:",
        frequents_sub: "⚡ Frequent Items (🏠 At home | ✏️ Edit):", add_product_sub: "📝 Add Item (0.00€ if price unknown):",
        name_ph: "Product...", price_ph: "Price € (0.00)", btn_save_list: "Save to List",
        edit_prod_title: "✏️ Edit Product", edit_prod_name: "Product name:", edit_prod_price: "Price (€):", edit_prod_cat: "Category:", edit_prod_super: "Assigned supermarket:", btn_save: "Save",
        cart_title: "🛒 Cart Items", btn_share_cart: "Share List via WhatsApp", hist_title: "📜 Shopping History",
        settings_title: "⚙️ Settings", supers_manage_title: "🏪 My Supermarkets, Cards & GPS (Max 5):", super_name_ph: "e.g. Mercadona, Lidl...", btn_add_short: "Add",
        lang_select_label: "🌐 App Language:", budget_limit_label: "Budget Limit (€):", btn_save_limit: "Save Limit", btn_view_hist: "📜 View Saved History",
        danger_zone: "⚠️ DANGER ZONE", btn_clear_hist: "Clear Complete History", switch_aisles_label: "🛒 Sort by Aisles / Zones:",
        sync_title: "📱 Sync & Sharing Key:",
        sync_share_warning: "ℹ️ Same key = shared list across both phones. Editing at the exact same time or offline may cause a concurrent save clash.",
        btn_copy_key: "Copy Key", btn_link_device: "Link Device", btn_unlink_device: "Unlink Device",
        link_modal_desc: "Paste the key (usr_...) from the main device to join the shared list.", btn_link_now: "Link Now",
        zone_entrance: "Zone 1: Entrance & Fresh", zone_dry: "Zone 2: Dry Aisles", zone_cold: "Zone 3: Cold & Meats", zone_home: "Zone 4: Cleaning & Care", zone_checkout: "Zone 5: Checkout & Frozen",
        scanner_title: "Upload Receipt Photo", scanner_sub: "Upload a photo or screenshot of your receipt.",
        scanner_super_label: "🏪 Assign items to supermarket:", btn_open_camera: "Upload Photo", btn_open_gallery: "Upload Photo", btn_snap_photo: "Take Photo",
        btn_photo_ticket: "Upload Receipt Photo", photo_tip: "Focus clearly on item names and prices", ocr_local_tip: "Processed locally on your device",
        acc_items_title: "Detected Items:", btn_add_more_photos: "Upload another section", btn_cancel: "Cancel", btn_import_app: "Import To App!",
        in_cart_badge: "in cart:", general_super: "Fallback / General", no_frequents: "No frequent products yet.",
        no_prod_super_msg: "No products saved for this supermarket in this category.",
        search_view_btn: "View", search_open_btn: "Open", search_not_found: "Not in frequent items. Tap + Cart to add directly.",
        ocr_analyzing: "Scanning...", ocr_no_prices: "No clear prices recognized in this photo.", ocr_read_error: "Image read error, try focusing better",
        last_purchase_lbl: "Last purchase", tap_view_list: "Tap to view list", no_recent_purchases: "No recent saved purchases.",
        month_spent_lbl: "Total spent this month", cart_empty_msg: "Cart is empty.", no_saved_history: "No saved purchases in history.",
        btn_reorder: "Reorder", saved_history_toast: "Purchase saved to history!",
        prod_apples: "Apples", prod_bananas: "Bananas", prod_tomatoes: "Tomatoes", prod_lettuce: "Lettuce",
        prod_chicken_breast: "Chicken Breast", prod_minced_meat: "Minced Meat", prod_detergent: "Laundry Detergent",
        prod_floor_cleaner: "Floor Cleaner", prod_pack_milk: "Milk Pack 6L", prod_liter_milk: "Liter Milk",
        prod_lentils_can: "Canned Lentils", prod_chickpeas: "Chickpeas", prod_olives_can: "Canned Olives", prod_tuna_can: "Canned Tuna"
    },
    fr: {
        btn_cart: "Panier", search_ph: "🔍 Écrire un produit (ex. persil, tomate)...", app_heading: "Dépenses Familiales",
        tab_food: "ALIMENTATION", tab_home: "MAISON ET DIVERS", all_supers: "Supermarché",
        whats_new_title: "Nouveautés SuperMart v3.6.7", whats_new_sub: "Tous vos outils intacts + améliorations en magasin :",
        whats_new_1: "🏠 <strong>Bouton « À la maison » dans les Favoris :</strong> Remplace le bouton déplacer la catégorie (toujours dans le Crayon). En appuyant dessus, il marque le produit en vert comme disponible à la maison et le retire du panier.",
        whats_new_2: "📌 <strong>Importer dans les Favoris depuis l'Historique :</strong> Ajoutez en un clic les nouveaux articles d'un ticket payé sans doublons.",
        whats_new_3: "📷 <strong>Importer photo de reçu et WhatsApp :</strong> Lit les prix unitaires, fusionne les articles au poids (kg) et partage sur WhatsApp.",
        whats_new_btn: "Super, merci !", cart_progress_lbl: "Dans le panier :", btn_add_cart_short: "+ Panier",
        dup_freq_warn: "⚠️ « {prod} » est déjà enregistré dans cette liste de favoris.",
        btn_share_whatsapp_short: "Partager WhatsApp",
        btn_import_hist_freq: "Importer aux Favoris",
        hist_import_added: "📌 {count} nouveaux importés aux Favoris ({super})",
        hist_import_all_exist: "ℹ️ Tous les articles de ce ticket sont déjà dans les Favoris.",
        rem_super_title: "Confirmer le Supermarché", rem_super_select_lbl: "Dans quel supermarché enregistrer ceci ?",
        rem_super_confirm_btn: "Confirmer et Enregistrer",
        rem_super_msg_single: "Vous allez enregistrer <strong>{prod}</strong> ({precio}) dans <strong>{super}</strong>. Vérifiez avant de valider.",
        rem_super_msg_batch: "Vous allez enregistrer <strong>{count} articles</strong> dans <strong>{super}</strong>. Confirmez le magasin avant d'enregistrer.",
        btn_paste_ticket_alt: "Reçu par Email ou WhatsApp ? Coller ici", paste_modal_title: "Coller Liste ou Ticket Numérique",
        paste_modal_desc: "Collez une liste WhatsApp ou le texte d'un reçu reçu par email/WhatsApp :",
        paste_textarea_ph: "Ex.\nLait, pain, tomates...", btn_paste_clip: "📋 Coller", btn_analyze_text: "🔍 Détecter",
        btn_import_to_cart: "🛒 Ajouter au Panier", btn_import_to_freq: "📌 Enregistrer dans Favoris", paste_empty_warn: "Collez un texte d'abord", cat_switch_lbl: "Catégorie:",
        cat_fruit: "Fruits", cat_veg: "Légumes", cat_meat: "Boucherie", cat_fish: "Poissonnerie", cat_milk: "Lait", cat_dairy: "Produits Laitiers", cat_coldcuts: "Charcuterie", cat_bread: "Pain/Boulangerie", cat_pantry: "Pâtes/Riz/Légumes", cat_eggs: "Œufs",
        cat_oils: "Huiles", cat_canned: "Conserves", cat_coffee: "Café/Cacao", cat_drinks: "Boissons", cat_snacks: "Snacks/Friandises", cat_frozen: "Surgelés", cat_cleaning: "Nettoyage", cat_hygiene: "Hygiène", cat_paper: "Papier/Divers", cat_pets: "Animaux",
        btn_pay: "PAYER", pay_modal_title: "💳 Enregistrer l'achat", pay_modal_sub: "Dans quel supermarché avez-vous acheté ?", btn_confirm_save: "Enregistrer",
        btn_show_loyalty_pay: "Afficher la Carte de Fidélité en Caisse", loyalty_modal_title: "💳 Cartes de Fidélité", loyalty_empty: "Aucune carte enregistrée.",
        loyalty_tip_box: "💡 Présentez le code en caisse. Appuyez ci-dessous pour ajouter ou modifier la photo :",
        btn_upload_card: "📸 Photo / Capture de la Carte", btn_delete_card: "🗑️ Supprimer la Carte", btn_back_cards: "← Toutes les Cartes", card_saved_ok: "💳 Carte de fidélité enregistrée !",
        dup_cart_title: "Déjà dans le panier", dup_cart_msg: "Vous avez déjà <strong>{prod}</strong> ({qty}x) dans le panier. Ajouter <strong>{add}x</strong> de plus ?", btn_add_anyway: "+ Ajouter quand même",
        move_cat_title: "Changer de Catégorie", move_cat_sub: "Choisissez la bonne catégorie :", btn_move_now: "Déplacer Ici", moved_cat_toast: "📂 Déplacé vers {cat}",
        geo_locating: "📍 Localisation GPS du magasin...", geo_detected_ok: "📍 Détecté par GPS : {super} ({dist}m)",
        geo_doubt_multi: "⚠️ {count} magasins proches. Choisissez :", geo_unknown_place: "📍 Nouveau lieu : saisissez le supermarché", geo_saved_here: "📍 Position GPS enregistrée pour {super}",
        cafe_title: "☕ Soutenir le projet", cafe_desc: "<strong>SuperMart</strong> est gratuit et sans publicité.", pay_revolut: "💳 Carte / Google Pay", pay_paypal: "🅿️ PayPal", btn_buy_coffee_subtle: "Soutenir le projet",
        tut_title: "📖 Guide d'utilisation v3.6.7", tut_step1_b: "Notez vite:", tut_step1: "Choisissez votre supermarché en haut (chacun a son propre panier) et ajoutez depuis la recherche ou 📋.", tut_step2_b: "En magasin:", tut_step2: "Touchez <b>🛒</b> en haut pour voir le panier par rayons.",
        tut_step3_scan_b: "🖼️ Importer Photo & 💳 Cartes:", tut_step3_scan: "Appuyez sur 💳 en haut pour votre carte fidélité en caisse, et utilisez le bouton flottant pour importer la photo du reçu.",
        tut_step3_b: "Budget:", tut_step3: "Contrôlez la barre de couleur.", tut_step4_b: "Fini:", tut_step4: "Appuyez sur PAYER.", btn_understood: "Compris!",
        calc_title: "🧮 Calculatrice", calc_use: "📋 Utiliser", offer_title: "⚖️ Calculateur d'offre:", price_label: "Prix:", grams_label: "Grammes:", units_label: "Qté:",
        frequents_sub: "⚡ Produits fréquents (🏠 À la maison | ✏️ Modifier) :", add_product_sub: "📝 Ajouter produit (0.00€ pour la liste) :", name_ph: "Produit...", price_ph: "Prix € (0.00)", btn_save_list: "Enregistrer",
        edit_prod_title: "✏️ Modifier", edit_prod_name: "Nom:", edit_prod_price: "Prix (€):", edit_prod_cat: "Catégorie:", edit_prod_super: "Supermarché:", btn_save: "Sauver",
        cart_title: "🛒 Produits dans le panier", btn_share_cart: "Partager sur WhatsApp", hist_title: "📜 Historique", settings_title: "⚙️ Paramètres",
        supers_manage_title: "🏪 Mes Supermarchés, Cartes & GPS (Max 5):", super_name_ph: "Ex. Carrefour, Lidl...", btn_add_short: "Ajouter",
        lang_select_label: "🌐 Langue de l'application:", budget_limit_label: "Limite de budget (€):", btn_save_limit: "Enregistrer la limite", btn_view_hist: "📜 Voir l'historique", danger_zone: "⚠️ ZONE DE DANGER", btn_clear_hist: "Effacer l'historique", switch_aisles_label: "🛒 Trier par rayons:", sync_title: "📱 Synchronisation et Clé:",
        sync_share_warning: "ℹ️ Même clé = liste partagée entre les deux téléphones. En cas de modification simultanée ou hors ligne, la dernière sauvegarde peut écraser l'autre.",
        btn_copy_key: "Copier clé", btn_link_device: "Lier appareil", btn_unlink_device: "Délier appareil",
        link_modal_desc: "Collez la clé (usr_...) de l'appareil principal.", btn_link_now: "Lier",
        zone_entrance: "Zone 1: Entrée & Frais", zone_dry: "Zone 2: Épicerie", zone_cold: "Zone 3: Froid & Viandes", zone_home: "Zone 4: Entretien", zone_checkout: "Zone 5: Caisse & Surgelés",
        scanner_title: "Importer Photo du Reçu", scanner_sub: "Importez une photo ou une capture d'écran de votre reçu.", scanner_super_label: "🏪 Assigner au supermarché:",
        btn_open_camera: "Importer Photo", btn_open_gallery: "Importer Photo", btn_snap_photo: "Prendre Photo", btn_photo_ticket: "Importer Photo du Reçu", photo_tip: "Reçu papier ou capture d'écran", ocr_local_tip: "Traité localement sur votre téléphone",
        acc_items_title: "Produits Détectés:", btn_add_more_photos: "Importer une autre section", btn_cancel: "Annuler", btn_import_app: "Importer Dans L'App!",
        in_cart_badge: "panier:", general_super: "Secours / Général", no_frequents: "Aucun produit fréquent pour le moment.", no_prod_super_msg: "Aucun produit enregistré pour ce supermarché dans cette catégorie.",
        search_view_btn: "Voir", search_open_btn: "Ouvrir", search_not_found: "Absent des favoris. Appuyez sur + Panier.",
        ocr_analyzing: "Analyse...", ocr_no_prices: "Aucun prix clair détecté sur cette photo.", ocr_read_error: "Erreur de lecture de l'image",
        last_purchase_lbl: "Dernier achat", tap_view_list: "Toucher pour voir la liste", no_recent_purchases: "Aucun achat récent enregistré.",
        month_spent_lbl: "Dépenses cumulées ce mois", cart_empty_msg: "Le panier est vide.", no_saved_history: "Aucun achat enregistré dans l'historique.",
        btn_reorder: "Commander à nouveau", saved_history_toast: "Achat enregistré dans l'historique !",
        prod_apples: "Pommes", prod_bananas: "Bananes", prod_tomatoes: "Tomates", prod_lettuce: "Laitue", prod_chicken_breast: "Blanc de Poulet", prod_minced_meat: "Viande Hachée", prod_detergent: "Lessive", prod_floor_cleaner: "Nettoyant Sol", prod_pack_milk: "Pack de Lait 6L", prod_liter_milk: "Litre de Lait", prod_lentils_can: "Lentilles en Boîte", prod_chickpeas: "Pois Chiches", prod_olives_can: "Olives en Boîte", prod_tuna_can: "Thon en Boîte"
    },
    it: {
        btn_cart: "Carrello", search_ph: "🔍 Scrivi prodotto (es. prezzemolo, pomodoro)...", app_heading: "Spese Familiari",
        tab_food: "ALIMENTARI", tab_home: "CASA E VARIE", all_supers: "Supermercato",
        whats_new_title: "Novità SuperMart v3.6.7", whats_new_sub: "Tutti i tuoi strumenti intatti + miglioramenti rapidi:",
        whats_new_1: "🏠 <strong>Pulsante «In casa» nei Frequenti:</strong> Sostituisce il pulsante sposta categoria (ancora nella Matita). Toccandolo lo segna in verde come disponibile in casa e lo toglie dal carrello.",
        whats_new_2: "📌 <strong>Importa nei Frequenti dalla Cronologia:</strong> Salva in un tocco i nuovi articoli di uno scontrino pagato senza duplicati.",
        whats_new_3: "📷 <strong>Carica foto scontrino e WhatsApp:</strong> Legge prezzi unitari, unisce articoli a peso (kg) e condivide su WhatsApp.",
        whats_new_btn: "Ottimo, grazie!", cart_progress_lbl: "Nel cestino fisico:", btn_add_cart_short: "+ Carrello",
        dup_freq_warn: "⚠️ «{prod}» è già salvato in questa lista dei frequenti.",
        btn_share_whatsapp_short: "Condividi WhatsApp",
        btn_import_hist_freq: "Importa nei Frequenti",
        hist_import_added: "📌 {count} nuovi importati nei Frequenti ({super})",
        hist_import_all_exist: "ℹ️ Tutti gli articoli di questo scontrino sono già nei Frequenti.",
        rem_super_title: "Conferma Supermercato", rem_super_select_lbl: "In quale supermercato vuoi registrarlo?",
        rem_super_confirm_btn: "Conferma e Salva",
        rem_super_msg_single: "Stai per registrare <strong>{prod}</strong> ({precio}) in <strong>{super}</strong>. Controlla prima di salvare.",
        rem_super_msg_batch: "Stai per registrare <strong>{count} prodotti</strong> in <strong>{super}</strong>. Conferma il supermercato prima di salvare.",
        btn_paste_ticket_alt: "Scontrino via Email o WhatsApp? Incolla qui", paste_modal_title: "Incolla Lista o Scontrino Digitale",
        paste_modal_desc: "Incolla qui una lista WhatsApp o il testo di uno scontrino digitale:",
        paste_textarea_ph: "Es.\nLatte, pane, pomodori...", btn_paste_clip: "📋 Incolla", btn_analyze_text: "🔍 Rileva",
        btn_import_to_cart: "🛒 Aggiungi al Carrello", btn_import_to_freq: "📌 Salva nei Frequenti", paste_empty_warn: "Incolla prima un testo", cat_switch_lbl: "Categoria:",
        cat_fruit: "Frutta", cat_veg: "Verdura", cat_meat: "Macelleria", cat_fish: "Pescheria", cat_milk: "Latte", cat_dairy: "Latticini", cat_coldcuts: "Salumi", cat_bread: "Pane/Pasticceria", cat_pantry: "Pasta/Riso/Legumi", cat_eggs: "Uova",
        cat_oils: "Oli", cat_canned: "Conserve", cat_coffee: "Caffè/Cacao", cat_drinks: "Bevande", cat_snacks: "Snack/Dolci", cat_frozen: "Surgelati", cat_cleaning: "Pulizia", cat_hygiene: "Igiene", cat_paper: "Carta/Varie", cat_pets: "Animali",
        btn_pay: "PAGA", pay_modal_title: "💳 Salva Acquisto", pay_modal_sub: "In quale supermercato hai fatto la spesa?", btn_confirm_save: "Salva Scontrino",
        btn_show_loyalty_pay: "Mostra Carta Fedeltà in Cassa", loyalty_modal_title: "💳 Carte Fedeltà", loyalty_empty: "Nessuna carta salvata.",
        loyalty_tip_box: "💡 Mostra il codice alla cassa. Tocca sotto per caricare o cambiare foto:",
        btn_upload_card: "📸 Foto / Screenshot Carta", btn_delete_card: "🗑️ Elimina Carta", btn_back_cards: "← Tutte le Carte", card_saved_ok: "💳 Carta fedeltà salvata!",
        dup_cart_title: "Già nel carrello", dup_cart_msg: "Hai già <strong>{prod}</strong> ({qty} pz) nel carrello. Aggiungere altri <strong>{add}</strong>?", btn_add_anyway: "+ Aggiungi comunque",
        move_cat_title: "Cambia Categoria", move_cat_sub: "Scegli la categoria corretta:", btn_move_now: "Sposta Qui", moved_cat_toast: "📂 Spostato in {cat}",
        geo_locating: "📍 Rilevamento supermercato GPS...", geo_detected_ok: "📍 Rilevato via GPS: {super} ({dist}m)",
        geo_doubt_multi: "⚠️ {count} supermercati vicini. Scegli:", geo_unknown_place: "📍 Nuovo posto: scrivi il supermercato", geo_saved_here: "📍 Posizione GPS salvata per {super}",
        cafe_title: "☕ Sostieni il progetto", cafe_desc: "<strong>SuperMart</strong> è gratuita e senza pubblicità.", pay_revolut: "💳 Carta / Google Pay", pay_paypal: "🅿️ PayPal", btn_buy_coffee_subtle: "Sostieni il progetto",
        tut_title: "📖 Come usare SuperMart v3.6.7", tut_step1_b: "Segna veloce:", tut_step1: "Scegli il supermercato in alto (ognuno ha il proprio carrello) e aggiungi dalla ricerca o 📋.", tut_step2_b: "Al supermercato:", tut_step2: "Tocca <b>🛒</b> in alto per vedere il carrello per corsie.",
        tut_step3_scan_b: "🖼️ Carica Foto & 💳 Carte:", tut_step3_scan: "Tocca 💳 in alto per la carta fedeltà in cassa, e usa il pulsante mobile per caricare la foto dello scontrino.",
        tut_step3_b: "Controllo spese:", tut_step3: "La barra indica il budget.", tut_step4_b: "Finito:", tut_step4: "Premi PAGA.", btn_understood: "Capito!",
        calc_title: "🧮 Calcolatrice", calc_use: "📋 Usa", offer_title: "⚖️ Calcolatore Offerta:", price_label: "Prezzo:", grams_label: "Grammi:", units_label: "Qtà:",
        frequents_sub: "⚡ Prodotti Frequenti (🏠 In casa | ✏️ Modifica):", add_product_sub: "📝 Aggiungi Prodotto (0.00€ per la lista):", name_ph: "Prodotto...", price_ph: "Prezzo € (0.00)", btn_save_list: "Salva in Lista",
        edit_prod_title: "✏️ Modifica", edit_prod_name: "Nome:", edit_prod_price: "Prezzo (€):", edit_prod_cat: "Categoria:", edit_prod_super: "Supermercato:", btn_save: "Salva",
        cart_title: "🛒 Prodotti nel Carrello", btn_share_cart: "Condividi su WhatsApp", hist_title: "📜 Cronologia", settings_title: "⚙️ Impostazioni",
        supers_manage_title: "🏪 I Miei Supermercati, Carte & GPS (Max 5):", super_name_ph: "Es. Conad, Lidl...", btn_add_short: "Aggiungi",
        lang_select_label: "🌐 Lingua dell'App:", budget_limit_label: "Limite Budget (€):", btn_save_limit: "Salva Limite", btn_view_hist: "📜 Vedi Cronologia", danger_zone: "⚠️ ZONA PERICOLO", btn_clear_hist: "Cancella Cronologia", switch_aisles_label: "🛒 Ordina per Corsie:", sync_title: "📱 Sincronizzazione e Chiave:",
        sync_share_warning: "ℹ️ Stessa chiave = lista condivisa tra i due telefoni. Se modificate insieme o offline, l'ultimo salvataggio può sovrascrivere una modifica simultanea.",
        btn_copy_key: "Copia Chiave", btn_link_device: "Collega Dispositivo", btn_unlink_device: "Scollega Dispositivo",
        link_modal_desc: "Incolla la chiave (usr_...) del dispositivo principale.", btn_link_now: "Collega",
        zone_entrance: "Zona 1: Ingresso e Freschi", zone_dry: "Zona 2: Corsie Secche", zone_cold: "Zona 3: Freddo e Carne", zone_home: "Zona 4: Pulizia", zone_checkout: "Zona 5: Uscita e Surgelati",
        scanner_title: "Carica Foto Scontrino", scanner_sub: "Carica una foto o screenshot del tuo scontrino.", scanner_super_label: "🏪 Assegna al supermercato:",
        btn_open_camera: "Carica Foto", btn_open_gallery: "Carica Foto", btn_snap_photo: "Scatta Foto", btn_photo_ticket: "Carica Foto Scontrino", photo_tip: "Scontrino cartaceo o screenshot", ocr_local_tip: "Elaborato localmente sul telefono",
        acc_items_title: "Prodotti Rilevati:", btn_add_more_photos: "Carica altra parte", btn_cancel: "Annulla", btn_import_app: "Importa Nell'App!",
        in_cart_badge: "carrello:", general_super: "Supporto / Generale", no_frequents: "Nessun prodotto frequente ancora.", no_prod_super_msg: "Nessun prodotto salvato per questo supermercato in questa categoria.",
        search_view_btn: "Vedi", search_open_btn: "Apri", search_not_found: "Non nei frequenti. Premi + Carrello.",
        ocr_analyzing: "Analisi...", ocr_no_prices: "Nessun prezzo chiaro rilevato in questa foto.", ocr_read_error: "Errore di lettura immagine",
        last_purchase_lbl: "Ultimo acquisto", tap_view_list: "Tocca per vedere la lista", no_recent_purchases: "Nessun acquisto recente salvato.",
        month_spent_lbl: "Spesa accumulata questo mese", cart_empty_msg: "Il carrello è vuoto.", no_saved_history: "Nessun acquisto salvato nella cronologia.",
        btn_reorder: "Acquista di nuovo", saved_history_toast: "Acquisto salvato nella cronologia!",
        prod_apples: "Mele", prod_bananas: "Banane", prod_tomatoes: "Pomodori", prod_lettuce: "Lattuga", prod_chicken_breast: "Petto di Pollo", prod_minced_meat: "Carne Macinata", prod_detergent: "Detersivo", prod_floor_cleaner: "Lavapavimenti", prod_pack_milk: "Confezione Latte 6L", prod_liter_milk: "Litro di Latte", prod_lentils_can: "Lenticchie in Scatola", prod_chickpeas: "Ceci", prod_olives_can: "Olive in Vaso", prod_tuna_can: "Tonno in Scatola"
    },
    de: {
        btn_cart: "Warenkorb", search_ph: "🔍 Produkt eingeben (z. B. Petersilie, Tomate)...", app_heading: "Familienausgaben",
        tab_food: "LEBENSMITTEL", tab_home: "HAUSHALT & MEHR", all_supers: "Supermarkt",
        whats_new_title: "Neu in SuperMart v3.6.7", whats_new_sub: "Alle Funktionen erhalten + schnelle Verbesserungen:",
        whats_new_1: "🏠 <strong>Button „Zuhause“ in Favoriten:</strong> Ersetzt Kategorie verschieben (noch im Stift). Markiert den Artikel grün als vorhanden und entfernt ihn aus dem Warenkorb.",
        whats_new_2: "📌 <strong>Aus Verlauf in Favoriten importieren:</strong> Speichere neue Artikel eines bezahlten Einkaufs mit einem Tipp ohne Duplikate.",
        whats_new_3: "📷 <strong>Belegfoto hochladen & WhatsApp:</strong> Erkennt Einzelpreise, verbindet Gewichtsartikel (kg) und teilt Belege per WhatsApp.",
        whats_new_btn: "Super, danke!", cart_progress_lbl: "Im Einkaufskorb:", btn_add_cart_short: "+ Korb",
        dup_freq_warn: "⚠️ „{prod}“ ist bereits in dieser Favoritenliste gespeichert.",
        btn_share_whatsapp_short: "WhatsApp teilen",
        btn_import_hist_freq: "In Favoriten importieren",
        hist_import_added: "📌 {count} neue Artikel in Favoriten importiert ({super})",
        hist_import_all_exist: "ℹ️ Alle Artikel dieses Belegs sind bereits in den Favoriten.",
        rem_super_title: "Supermarkt bestätigen", rem_super_select_lbl: "In welchem Supermarkt soll das gespeichert werden?",
        rem_super_confirm_btn: "Bestätigen & Speichern",
        rem_super_msg_single: "Du speicherst <strong>{prod}</strong> ({precio}) in <strong>{super}</strong>. Bitte kurz prüfen.",
        rem_super_msg_batch: "Du speicherst <strong>{count} Artikel</strong> in <strong>{super}</strong>. Bitte den Markt prüfen.",
        btn_paste_ticket_alt: "Beleg per E-Mail oder WhatsApp? Hier einfügen", paste_modal_title: "Liste oder Digitalen Beleg einfügen",
        paste_modal_desc: "Füge eine WhatsApp-Liste oder den Text eines digitalen Belegs ein:",
        paste_textarea_ph: "z. B.\nMilch, Brot, Tomaten...", btn_paste_clip: "📋 Einfügen", btn_analyze_text: "🔍 Erkennen",
        btn_import_to_cart: "🛒 In den Warenkorb", btn_import_to_freq: "📌 In Häufige speichern", paste_empty_warn: "Bitte zuerst Text einfügen", cat_switch_lbl: "Kategorie:",
        cat_fruit: "Obst", cat_veg: "Gemüse", cat_meat: "Metzgerei", cat_fish: "Fisch", cat_milk: "Milch", cat_dairy: "Molkerei", cat_coldcuts: "Wurstwaren", cat_bread: "Brot/Gebäck", cat_pantry: "Nudeln/Reis/Bohnen", cat_eggs: "Eier",
        cat_oils: "Öle", cat_canned: "Konserven", cat_coffee: "Kaffee/Kakao", cat_drinks: "Getränke", cat_snacks: "Snacks/Süßes", cat_frozen: "Tiefkühlkost", cat_cleaning: "Reinigung", cat_hygiene: "Hygiene", cat_paper: "Papier/Sonstiges", cat_pets: "Tiere",
        btn_pay: "BEZAHLEN", pay_modal_title: "💳 Einkauf speichern", pay_modal_sub: "In welchem Supermarkt hast du eingekauft?", btn_confirm_save: "Speichern",
        btn_show_loyalty_pay: "Kundenkarte an der Kasse zeigen", loyalty_modal_title: "💳 Kundenkarten", loyalty_empty: "Noch keine Karten gespeichert.",
        loyalty_tip_box: "💡 Barcode an der Kasse vorzeigen. Unten tippen zum Hochladen oder Ändern:",
        btn_upload_card: "📸 Foto / Screenshot der Karte", btn_delete_card: "🗑️ Karte löschen", btn_back_cards: "← Alle Karten", card_saved_ok: "💳 Kundenkarte gespeichert!",
        dup_cart_title: "Bereits im Warenkorb", dup_cart_msg: "Du hast bereits <strong>{prod}</strong> ({qty}x) im Warenkorb. Noch <strong>{add}x</strong> hinzufügen?", btn_add_anyway: "+ Trotzdem hinzufügen",
        move_cat_title: "Kategorie ändern", move_cat_sub: "Wähle die richtige Kategorie:", btn_move_now: "Hierher verschieben", moved_cat_toast: "📂 Verschoben nach {cat}",
        geo_locating: "📍 Supermarkt per GPS suchen...", geo_detected_ok: "📍 Per GPS erkannt: {super} ({dist}m)",
        geo_doubt_multi: "⚠️ {count} Märkte in der Nähe. Bitte wählen:", geo_unknown_place: "📍 Neuer Ort: Supermarkt eingeben", geo_saved_here: "📍 GPS-Standort für {super} gespeichert",
        cafe_title: "☕ Projekt unterstützen", cafe_desc: "<strong>SuperMart</strong> ist 100% kostenlos ohne Werbung.", pay_revolut: "💳 Karte / Google Pay", pay_paypal: "🅿️ PayPal", btn_buy_coffee_subtle: "Projekt unterstützen",
        tut_title: "📖 Anleitung v3.6.7", tut_step1_b: "Schnell notieren:", tut_step1: "Wähle oben deinen Supermarkt (jeder hat einen eigenen Warenkorb) und füge Artikel über Suche oder 📋 hinzu.", tut_step2_b: "Im Laden:", tut_step2: "Tippe oben auf <b>🛒</b> für den Warenkorb nach Gängen.",
        tut_step3_scan_b: "🖼️ Foto hochladen & 💳 Karten:", tut_step3_scan: "Tippe oben auf 💳 für deine Kundenkarte an der Kasse und lade Belegfotos über den schwebenden Button hoch.",
        tut_step3_b: "Budgetkontrolle:", tut_step3: "Achte auf den Farbbalken.", tut_step4_b: "Fertig:", tut_step4: "Tippe auf BEZAHLEN.", btn_understood: "Verstanden!",
        calc_title: "🧮 Rechner", calc_use: "📋 Nutzen", offer_title: "⚖️ Angebotsrechner:", price_label: "Preis:", grams_label: "Gramm:", units_label: "Menge:",
        frequents_sub: "⚡ Häufige Produkte (🏠 Zuhause | ✏️ Bearbeiten):", add_product_sub: "📝 Produkt hinzufügen (0.00€ für Liste):", name_ph: "Produkt...", price_ph: "Preis € (0.00)", btn_save_list: "Speichern",
        edit_prod_title: "✏️ Bearbeiten", edit_prod_name: "Name:", edit_prod_price: "Preis (€):", edit_prod_cat: "Kategorie:", edit_prod_super: "Supermarkt:", btn_save: "Speichern",
        cart_title: "🛒 Artikel im Warenkorb", btn_share_cart: "Auf WhatsApp teilen", hist_title: "📜 Verlauf", settings_title: "⚙️ Einstellungen",
        supers_manage_title: "🏪 Meine Supermärkte, Karten & GPS (Max. 5):", super_name_ph: "z.B. Lidl, Aldi, Rewe...", btn_add_short: "Hinzufügen",
        lang_select_label: "🌐 App-Sprache:", budget_limit_label: "Budgetlimit (€):", btn_save_limit: "Limit Speichern", btn_view_hist: "📜 Verlauf Anzeigen", danger_zone: "⚠️ GEFAHRENZONE", btn_clear_hist: "Verlauf Löschen", switch_aisles_label: "🛒 Nach Gängen sortieren:", sync_title: "📱 Synchronisation & Schlüssel:",
        sync_share_warning: "ℹ️ Gleicher Schlüssel = geteilte Liste zwischen beiden Handys. Bei gleichzeitiger Bearbeitung oder Offline-Nutzung kann das letzte Speichern einen Konflikt überschreiben.",
        btn_copy_key: "Schlüssel kopieren", btn_link_device: "Gerät verknüpfen", btn_unlink_device: "Gerät trennen",
        link_modal_desc: "Füge den Schlüssel (usr_...) des Hauptgeräts ein.", btn_link_now: "Verknüpfen",
        zone_entrance: "Zone 1: Eingang & Frische", zone_dry: "Zone 2: Vorratskammer", zone_cold: "Zone 3: Kühlung & Fleisch", zone_home: "Zone 4: Reinigung", zone_checkout: "Zone 5: Kasse & Tiefkühl",
        scanner_title: "Belegfoto hochladen", scanner_sub: "Lade ein Foto oder einen Screenshot deines Belegs hoch.", scanner_super_label: "🏪 Supermarkt zuweisen:",
        btn_open_camera: "Foto hochladen", btn_open_gallery: "Foto hochladen", btn_snap_photo: "Foto aufnehmen", btn_photo_ticket: "Belegfoto hochladen", photo_tip: "Papierbeleg oder Screenshot", ocr_local_tip: "Lokal auf dem Handy verarbeitet",
        acc_items_title: "Erkannte Artikel:", btn_add_more_photos: "Weiteren Teil hochladen", btn_cancel: "Abbrechen", btn_import_app: "In App Importieren!",
        in_cart_badge: "im korb:", general_super: "Backup / Allgemein", no_frequents: "Noch keine häufigen Produkte.", no_prod_super_msg: "Keine Produkte für diesen Supermarkt in dieser Kategorie gespeichert.",
        search_view_btn: "Ansehen", search_open_btn: "Öffnen", search_not_found: "Nicht in Favoriten. Tippe auf + Korb.",
        ocr_analyzing: "Analysiere...", ocr_no_prices: "Keine klaren Preise auf diesem Foto erkannt.", ocr_read_error: "Fehler beim Lesen des Bildes",
        last_purchase_lbl: "Letzter Einkauf", tap_view_list: "Tippen für Liste", no_recent_purchases: "Keine gespeicherten Einkäufe.",
        month_spent_lbl: "Ausgaben diesen Monat", cart_empty_msg: "Der Warenkorb ist leer.", no_saved_history: "Keine gespeicherten Einkäufe im Verlauf.",
        btn_reorder: "Erneut kaufen", saved_history_toast: "Einkauf im Verlauf gespeichert!",
        prod_apples: "Äpfel", prod_bananas: "Bananen", prod_tomatoes: "Tomaten", prod_lettuce: "Salat", prod_chicken_breast: "Hähnchenbrust", prod_minced_meat: "Hackfleisch", prod_detergent: "Waschmittel", prod_floor_cleaner: "Bodenreiniger", prod_pack_milk: "Milch 6L Pack", prod_liter_milk: "Liter Milch", prod_lentils_can: "Linsen Dose", prod_chickpeas: "Kichererbsen", prod_olives_can: "Oliven Glas", prod_tuna_can: "Thunfisch Dose"
    },
    pt: {
        btn_cart: "Carrinho", search_ph: "🔍 Digite o produto (ex. salsa, tomate)...", app_heading: "Despesas Familiares",
        tab_food: "ALIMENTAÇÃO", tab_home: "CASA E VARIOS", all_supers: "Supermercado",
        whats_new_title: "Novidades SuperMart v3.6.7", whats_new_sub: "Todas as suas funções intactas + melhorias rápidas:",
        whats_new_1: "🏠 <strong>Botão «Em casa» nos Frequentes:</strong> Substitui mover categoria (ainda no Lápis). Marca o produto a verde como disponível em casa e retira-o automaticamente do carrinho.",
        whats_new_2: "📌 <strong>Importar para Frequentes pelo Histórico:</strong> Guarde num toque os novos produtos de uma compra paga sem duplicados.",
        whats_new_3: "📷 <strong>Carregar foto do recibo e WhatsApp:</strong> Lê preços unitários, junta artigos a peso (kg) e partilha no WhatsApp.",
        whats_new_btn: "Ótimo, obrigado!", cart_progress_lbl: "No cesto físico:", btn_add_cart_short: "+ Carrinho",
        dup_freq_warn: "⚠️ «{prod}» já está guardado nesta lista de frequentes.",
        btn_share_whatsapp_short: "Partilhar WhatsApp",
        btn_import_hist_freq: "Importar para Frequentes",
        hist_import_added: "📌 {count} novos importados para Frequentes ({super})",
        hist_import_all_exist: "ℹ️ Todos os artigos deste talão já estão nos Frequentes.",
        rem_super_title: "Confirmar Supermercado", rem_super_select_lbl: "Em que supermercado deseja registar isto?",
        rem_super_confirm_btn: "Confirmar e Guardar",
        rem_super_msg_single: "Vai registar <strong>{prod}</strong> ({precio}) em <strong>{super}</strong>. Verifique antes de guardar.",
        rem_super_msg_batch: "Vai registar <strong>{count} artigos</strong> em <strong>{super}</strong>. Confirme o supermercado antes de guardar.",
        btn_paste_ticket_alt: "Recibo por Email ou WhatsApp? Colar aqui", paste_modal_title: "Colar Lista ou Recibo Digital",
        paste_modal_desc: "Cole uma lista do WhatsApp ou o texto de um recibo digital:",
        paste_textarea_ph: "Ex.\nLeite, pão, tomates...", btn_paste_clip: "📋 Colar", btn_analyze_text: "🔍 Detetar",
        btn_import_to_cart: "🛒 Adicionar ao Carrinho", btn_import_to_freq: "📌 Guardar nos Frequentes", paste_empty_warn: "Cole um texto primeiro", cat_switch_lbl: "Categoria:",
        cat_fruit: "Fruta", cat_veg: "Legumes", cat_meat: "Talho", cat_fish: "Peixaria", cat_milk: "Leite", cat_dairy: "Lacticínios", cat_coldcuts: "Charcutaria", cat_bread: "Pão/Pastelaria", cat_pantry: "Massa/Arroz/Legumes", cat_eggs: "Ovos",
        cat_oils: "Óleos", cat_canned: "Conservas", cat_coffee: "Café/Cacau", cat_drinks: "Bebidas", cat_snacks: "Doces/Snacks", cat_frozen: "Congelados", cat_cleaning: "Limpeza", cat_hygiene: "Higiene", cat_paper: "Papel/Vários", cat_pets: "Animais",
        btn_pay: "PAGAR", pay_modal_title: "💳 Guardar Compra", pay_modal_sub: "Em que supermercado comprou?", btn_confirm_save: "Guardar",
        btn_show_loyalty_pay: "Mostrar Cartão Cliente na Caixa", loyalty_modal_title: "💳 Cartões de Supermercado", loyalty_empty: "Ainda não há cartões guardados.",
        loyalty_tip_box: "💡 Mostre o código ao leitor da caixa. Toque abaixo para carregar ou alterar foto:",
        btn_upload_card: "📸 Foto / Captura do Cartão", btn_delete_card: "🗑️ Apagar Cartão", btn_back_cards: "← Todos os Cartões", card_saved_ok: "💳 Cartão guardado para a caixa!",
        dup_cart_title: "Já está no carrinho", dup_cart_msg: "Já tem <strong>{prod}</strong> ({qty} un) no carrinho. Adicionar mais <strong>{add} un</strong>?", btn_add_anyway: "+ Adicionar mesmo assim",
        move_cat_title: "Mudar de Categoria", move_cat_sub: "Escolha a categoria correta:", btn_move_now: "Mover Aqui", moved_cat_toast: "📂 Movido para {cat}",
        geo_locating: "📍 A localizar supermercado por GPS...", geo_detected_ok: "📍 Detetado por GPS: {super} ({dist}m)",
        geo_doubt_multi: "⚠️ {count} supermercados perto. Escolha:", geo_unknown_place: "📍 Local novo: escreva o supermercado", geo_saved_here: "📍 Localização GPS guardada para {super}",
        cafe_title: "☕ Apoiar o projeto", cafe_desc: "<strong>SuperMart</strong> é 100% gratuito e sem anúncios.", pay_revolut: "💳 Cartão / Google Pay", pay_paypal: "🅿️ PayPal", btn_buy_coffee_subtle: "Apoiar o projeto",
        tut_title: "📖 Como usar SuperMart v3.6.7", tut_step1_b: "Aponte rápido:", tut_step1: "Escolha o supermercado no topo (cada um tem o seu próprio carrinho) e adicione pela pesquisa ou 📋.", tut_step2_b: "No supermercado:", tut_step2: "Toque em <b>🛒</b> no topo para ver o carrinho por corredores.",
        tut_step3_scan_b: "🖼️ Carregar Foto & 💳 Cartões:", tut_step3_scan: "Toque em 💳 no topo para mostrar o cartão na caixa, e use o botão flutuante para carregar a foto do recibo.",
        tut_step3_b: "Controlo de gastos:", tut_step3: "Veja a barra de orçamento.", tut_step4_b: "Ao terminar:", tut_step4: "Toque em PAGAR.", btn_understood: "Entendido!",
        calc_title: "🧮 Calculadora", calc_use: "📋 Usar", offer_title: "⚖️ Calculadora de Oferta:", price_label: "Preço:", grams_label: "Gramas:", units_label: "Qtd:",
        frequents_sub: "⚡ Produtos Frequentes (🏠 Em casa | ✏️ Editar):", add_product_sub: "📝 Adicionar Produto (0.00€ para lista):", name_ph: "Produto...", price_ph: "Preço € (0.00)", btn_save_list: "Guardar na Lista",
        edit_prod_title: "✏️ Editar", edit_prod_name: "Nome:", edit_prod_price: "Preço (€):", edit_prod_cat: "Categoria:", edit_prod_super: "Supermercado:", btn_save: "Guardar",
        cart_title: "🛒 Produtos no Carrinho", btn_share_cart: "Partilhar no WhatsApp", hist_title: "📜 Histórico", settings_title: "⚙️ Configurações",
        supers_manage_title: "🏪 Meus Supermercados, Cartões & GPS (Máx. 5):", super_name_ph: "Ex. Continente, Lidl...", btn_add_short: "Adicionar",
        lang_select_label: "🌐 Idioma da Aplicação:", budget_limit_label: "Limite de Orçamento (€):", btn_save_limit: "Guardar Limite", btn_view_hist: "📜 Ver Histórico", danger_zone: "⚠️ ZONA DE PERIGO", btn_clear_hist: "Limpar Histórico Completo", switch_aisles_label: "🛒 Ordenar por Corredores:", sync_title: "📱 Sincronização e Chave:",
        sync_share_warning: "ℹ️ Mesma chave = lista partilhada entre ambos os telemóveis. Se editarem em simultâneo ou sem rede, a última gravação pode sobrepor uma alteração.",
        btn_copy_key: "Copiar Chave", btn_link_device: "Vincular Dispositivo", btn_unlink_device: "Desvincular Dispositivo",
        link_modal_desc: "Cole a chave (usr_...) do dispositivo principal.", btn_link_now: "Vincular",
        zone_entrance: "Zona 1: Entrada e Frescos", zone_dry: "Zona 2: Corredores Secos", zone_cold: "Zona 3: Frio e Carnes", zone_home: "Zona 4: Limpeza", zone_checkout: "Zona 5: Saída e Congelados",
        scanner_title: "Carregar Foto do Recibo", scanner_sub: "Carregue uma foto ou captura de ecrã do seu recibo.", scanner_super_label: "🏪 Atribuir ao supermercado:",
        btn_open_camera: "Carregar Foto", btn_open_gallery: "Carregar Foto", btn_snap_photo: "Tirar Foto", btn_photo_ticket: "Carregar Foto do Recibo", photo_tip: "Recibo em papel ou captura de ecrã", ocr_local_tip: "Processado localmente no telemóvel",
        acc_items_title: "Produtos Detetados:", btn_add_more_photos: "Carregar outra secção", btn_cancel: "Cancelar", btn_import_app: "Importar Para A App!",
        in_cart_badge: "no carrinho:", general_super: "Apoio / Geral", no_frequents: "Ainda não há produtos frequentes.", no_prod_super_msg: "Não há produtos guardados para este supermercado nesta categoria.",
        search_view_btn: "Ver", search_open_btn: "Abrir", search_not_found: "Não está nos frequentes. Toque em + Carrinho.",
        ocr_analyzing: "A analisar...", ocr_no_prices: "Não foram reconhecidos preços claros nesta foto.", ocr_read_error: "Erro ao ler imagem",
        last_purchase_lbl: "Última compra", tap_view_list: "Toque para ver a lista", no_recent_purchases: "Sem compras recentes guardadas.",
        month_spent_lbl: "Gasto acumulado este mês", cart_empty_msg: "O carrinho está vazio.", no_saved_history: "Sem compras guardadas no histórico.",
        btn_reorder: "Voltar a comprar", saved_history_toast: "Compra guardada no histórico!",
        prod_apples: "Maçãs", prod_bananas: "Bananas", prod_tomatoes: "Tomates", prod_lettuce: "Alface", prod_chicken_breast: "Peito de Frango", prod_minced_meat: "Carne Picada", prod_detergent: "Detergente", prod_floor_cleaner: "Detergente de Chão", prod_pack_milk: "Pack de Leite 6L", prod_liter_milk: "Litro de Leite", prod_lentils_can: "Lentilhas em Lata", prod_chickpeas: "Grão de Bico", prod_olives_can: "Azeitonas em Frasco", prod_tuna_can: "Atum em Lata"
    },
    ca: {
        btn_cart: "Cistella", search_ph: "🔍 Escriu un producte (ex. julivert, tomàquet)...", app_heading: "Despesa Familiar",
        tab_food: "ALIMENTACIÓ", tab_home: "LLAR I VARIS", all_supers: "Supermercat",
        whats_new_title: "Novetats SuperMart v3.6.7", whats_new_sub: "Totes les teves eines intactes + millores ràpides:",
        whats_new_1: "🏠 <strong>Botó «A casa» als Freqüents:</strong> Substitueix moure categoria (segueix dins el Llapis). El marca en verd com a disponible a casa i el treu automàticament de la cistella.",
        whats_new_2: "📌 <strong>Importar als Freqüents des de l'Historial:</strong> Desa en un toc els productes nous de qualsevol compra pagada sense duplicar els que ja tenies.",
        whats_new_3: "📷 <strong>Pujar foto de tiquet i WhatsApp:</strong> Llegeix preus unitaris, uneix productes a pes (kg) i comparteix per WhatsApp.",
        whats_new_btn: "Genial, gràcies!", cart_progress_lbl: "A la cistella física:", btn_add_cart_short: "+ Cistella",
        dup_freq_warn: "⚠️ «{prod}» ja és guardat en aquesta llista de freqüents.",
        btn_share_whatsapp_short: "Compartir WhatsApp",
        btn_import_hist_freq: "Importar a Freqüents",
        hist_import_added: "📌 {count} nous importats a Freqüents ({super})",
        hist_import_all_exist: "ℹ️ Tots els productes d'aquest tiquet ja són als Freqüents.",
        rem_super_title: "Confirmar Supermercat", rem_super_select_lbl: "En quin supermercat vols registrar això?",
        rem_super_confirm_btn: "Confirmar i Guardar",
        rem_super_msg_single: "Vas a registrar <strong>{prod}</strong> ({precio}) a <strong>{super}</strong>. Revisa-ho abans de guardar.",
        rem_super_msg_batch: "Vas a registrar <strong>{count} productes</strong> a <strong>{super}</strong>. Comprova el supermercat abans de guardar.",
        btn_paste_ticket_alt: "Tiquet per Email o WhatsApp? Enganxa aquí", paste_modal_title: "Enganxar Llista o Tiquet Digital",
        paste_modal_desc: "Enganxa una llista de WhatsApp o el text d'un tiquet digital:",
        paste_textarea_ph: "Ex.\nLlet, pa, tomàquets...", btn_paste_clip: "📋 Enganxar", btn_analyze_text: "🔍 Detectar",
        btn_import_to_cart: "🛒 Afegir a la Cistella", btn_import_to_freq: "📌 Guardar als Freqüents", paste_empty_warn: "Enganxa un text primer", cat_switch_lbl: "Categoria:",
        cat_fruit: "Fruita", cat_veg: "Verdura", cat_meat: "Carnisseria", cat_fish: "Peixateria", cat_milk: "Llet", cat_dairy: "Làctics", cat_coldcuts: "Embotits", cat_bread: "Pa/Forneria", cat_pantry: "Llegums/Pasta/Arròs", cat_eggs: "Ous",
        cat_oils: "Olis", cat_canned: "Conserves", cat_coffee: "Cafè/Cacau", cat_drinks: "Begudes", cat_snacks: "Snacks/Dolços", cat_frozen: "Congelats", cat_cleaning: "Neteja", cat_hygiene: "Higiene", cat_paper: "Paper/Varis", cat_pets: "Mascotes",
        btn_pay: "PAGAR", pay_modal_title: "💳 Finalitzar i Guardar", pay_modal_sub: "A quin supermercat has comprat?", btn_confirm_save: "Guardar Tiquet",
        btn_show_loyalty_pay: "Ensenyar Targeta de Punts a Caixa", loyalty_modal_title: "💳 Targetes de Supermercat", loyalty_empty: "Encara no tens targetes guardades.",
        loyalty_tip_box: "💡 Ensenya el codi al lector de caixa. Prem avall per pujar o canviar foto:",
        btn_upload_card: "📸 Foto / Captura de Targeta", btn_delete_card: "🗑️ Esborrar Targeta", btn_back_cards: "← Totes les Targetes", card_saved_ok: "💳 Targeta guardada per a caixa!",
        dup_cart_title: "Ja és a la cistella", dup_cart_msg: "Ja tens <strong>{prod}</strong> ({qty} uts) a la cistella. Vols afegir <strong>{add} uts</strong> més?", btn_add_anyway: "+ Afegir igualment",
        move_cat_title: "Canviar de Categoria", move_cat_sub: "Tria la categoria correcta:", btn_move_now: "Moure Aquí", moved_cat_toast: "📂 Mogut a {cat}",
        geo_locating: "📍 Localitzant supermercat per GPS...", geo_detected_ok: "📍 Detectat per GPS: {super} ({dist}m)",
        geo_doubt_multi: "⚠️ Hi ha {count} súpers a prop. Tria o escriu:", geo_unknown_place: "📍 Lloc nou: escriu el supermercat", geo_saved_here: "📍 Ubicació GPS guardada per a {super}",
        cafe_title: "☕ Donar suport al projecte", cafe_desc: "<strong>SuperMart</strong> és una aplicació gratuïta i sense anuncis.", pay_revolut: "💳 Targeta / Google Pay", pay_paypal: "🅿️ PayPal", btn_buy_coffee_subtle: "Donar suport al projecte",
        tut_title: "📖 Com usar SuperMart v3.6.7", tut_step1_b: "Apunta en segons:", tut_step1: "Tria el supermercat a dalt (cadascun té la seva pròpia cistella) i afegeix des del cercador o 📋.", tut_step2_b: "Al súper:", tut_step2: "Toca <b>🛒</b> a dalt per veure el carro per passadissos.",
        tut_step3_scan_b: "🖼️ Pujar Foto i 💳 Targetes:", tut_step3_scan: "Toca 💳 a dalt per ensenyar la targeta de punts a caixa, i usa el botó flotant per pujar la foto del tiquet.",
        tut_step3_b: "Control de despesa:", tut_step3: "El semàfor t'avisarà del pressupost.", tut_step4_b: "En acabar:", tut_step4: "Prem PAGAR.", btn_understood: "Entès!",
        calc_title: "🧮 Calculadora", calc_use: "📋 Usar", offer_title: "⚖️ Calculador d'Oferta:", price_label: "Preu:", grams_label: "Grams:", units_label: "Uts:",
        frequents_sub: "⚡ Productes Freqüents (🏠 A casa | ✏️ Editar):", add_product_sub: "📝 Apuntar Producte (0.00€ si no ho saps):", name_ph: "Producte...", price_ph: "Preu € (0.00)", btn_save_list: "Guardar a la Llista",
        edit_prod_title: "✏️ Editar", edit_prod_name: "Nom:", edit_prod_price: "Preu (€):", edit_prod_cat: "Categoria:", edit_prod_super: "Supermercat:", btn_save: "Guardar",
        cart_title: "🛒 Productes a la Cistella", btn_share_cart: "Compartir per WhatsApp", hist_title: "📜 Historial de Compres", settings_title: "⚙️ Configuració",
        supers_manage_title: "🏪 Els Meus Supermercats, Targetes i GPS (Màx. 5):", super_name_ph: "Ex. Mercadona, Lidl...", btn_add_short: "Afegir",
        lang_select_label: "🌐 Idioma de l'Aplicació:", budget_limit_label: "Límit de Pressupost (€):", btn_save_limit: "Guardar Límit", btn_view_hist: "📜 Veure Historial Guardat", danger_zone: "⚠️ ZONA DE PERILL", btn_clear_hist: "Esborrar Historial Complet", switch_aisles_label: "🛒 Ordenar per Passadissos:", sync_title: "📱 Sincronització i Clau:",
        sync_share_warning: "ℹ️ Mateixa clau = llista compartida entre els dos mòbils. Si editeu alhora o sense xarxa, l'últim guardat pot trepitjar un canvi simultani.",
        btn_copy_key: "Copiar Clau", btn_link_device: "Vincular Mòbil", btn_unlink_device: "Desvincular Dispositiu",
        link_modal_desc: "Enganxa la clau (usr_...) del dispositiu principal.", btn_link_now: "Vincular",
        zone_entrance: "Zona 1: Entrada i Frescos", zone_dry: "Zona 2: Passadissos Secs", zone_cold: "Zona 3: Murals de Fred i Carn", zone_home: "Zona 4: Neteja", zone_checkout: "Zona 5: Sortida i Congelats",
        scanner_title: "Pujar Foto de Tiquet", scanner_sub: "Puja una foto o captura de pantalla del teu tiquet.", scanner_super_label: "🏪 Assignar al supermercat:",
        btn_open_camera: "Pujar Foto", btn_open_gallery: "Pujar Foto", btn_snap_photo: "Fer Foto", btn_photo_ticket: "Pujar Foto de Tiquet", photo_tip: "Tiquet en paper o captura de pantalla", ocr_local_tip: "Processat localment al teu mòbil",
        acc_items_title: "Productes Detectats:", btn_add_more_photos: "Pujar un altre tram", btn_cancel: "Cancel·lar", btn_import_app: "Importar A L'App!",
        in_cart_badge: "a la cistella:", general_super: "Suport / General", no_frequents: "Encara no hi ha productes freqüents.", no_prod_super_msg: "No hi ha productes guardats per a aquest supermercat en aquesta categoria.",
        search_view_btn: "Veure", search_open_btn: "Obrir", search_not_found: "No és als freqüents. Prem + Cistella.",
        ocr_analyzing: "Analitzant...", ocr_no_prices: "No s'han reconegut preus clars en aquesta foto.", ocr_read_error: "Error en llegir la imatge",
        last_purchase_lbl: "Última compra", tap_view_list: "Toca per veure la llista", no_recent_purchases: "Sense compres recents guardades.",
        month_spent_lbl: "Despesa acumulada aquest mes", cart_empty_msg: "La cistella és buida.", no_saved_history: "No hi ha compres guardades a l'historial.",
        btn_reorder: "Tornar a comprar", saved_history_toast: "Compra guardada a l'historial!",
        prod_apples: "Pomes", prod_bananas: "Plàtans", prod_tomatoes: "Tomàquets", prod_lettuce: "Enciam", prod_chicken_breast: "Pit de Pollastre", prod_minced_meat: "Carn Picada", prod_detergent: "Detergent", prod_floor_cleaner: "Fregaterres", prod_pack_milk: "Pack Llet 6L", prod_liter_milk: "Llitre Llet", prod_lentils_can: "Llenties de Pot", prod_chickpeas: "Cigrons", prod_olives_can: "Olives de Pot", prod_tuna_can: "Tonyina en Llauna"
    }
};

let langKey = navigator.language ? navigator.language.split('-')[0] : 'es';
if (!i18n[langKey]) langKey = 'es';
let t = i18n[langKey];

function ocultarEnlacesExternosEnAppInstalada() {
    const esStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true || document.referrer.includes('android-app://');
    if (esStandalone) document.querySelectorAll('.bloque-apoyo-web').forEach(el => { el.style.display = 'none'; });
}

function renderGridCategorias() {
    const p1 = document.getElementById('p1');
    const p2 = document.getElementById('p2');
    const gridPasillos = document.getElementById('grid-pasillos');
    const crearBotonHtml = (c, prefijoId) => `<button class="boton" id="btn-${prefijoId}-${c.key}" onclick="abrirCategoria('${c.key}')"><i class="fas ${c.icon} ${c.color}"></i><span data-i18n="${c.i18n}">${escaparHtml(obtenerNombreCategoria(c.key))}</span><span class="subtotal-tag" id="${prefijoId}-${c.key}">0.00€</span></button>`;
    if (p1) p1.innerHTML = CATEGORIAS_MAESTRA.filter(c => c.tab === 1).map(c => crearBotonHtml(c, 'sub')).join('');
    if (p2) p2.innerHTML = CATEGORIAS_MAESTRA.filter(c => c.tab === 2).map(c => crearBotonHtml(c, 'sub')).join('');
    if (gridPasillos) {
        gridPasillos.innerHTML = ZONAS_PASILLOS_ORDEN.map(z => {
            const tituloZona = `<div class="titulo-zona-seccion">📍 <span data-i18n="${z.id}">${t[z.id] || z.id}</span></div>`;
            const btns = z.cats.map(catKey => { const cfg = CATEGORIAS_MAESTRA.find(x => x.key === catKey); return cfg ? crearBotonHtml(cfg, 'subp') : ''; }).join('');
            return tituloZona + btns;
        }).join('');
    }
}

function obtenerNombreCategoria(cat) {
    const claveI18n = mapaCategoriasI18n[cat];
    return (claveI18n && i18n[langKey] && i18n[langKey][claveI18n]) ? i18n[langKey][claveI18n] : cat;
}

function cambiarIdiomaManual(lang) {
    if(i18n[lang]) {
        langKey = lang; t = i18n[langKey];
        guardarSoloLocalDB('supermart_lang', langKey);
        aplicarTraducciones(); renderBarraSupermercados(); actualizar(true);
        if(categoriaActiva) {
            const nomCat = obtenerNombreCategoria(categoriaActiva);
            document.getElementById('modal-cat-titulo').innerText = `${nomCat} (${obtenerSupermercadoActivo()})`;
            poblarSelectCategorias('select-cambiar-cat-modal', categoriaActiva);
            renderFrecuentes();
        }
        if (document.getElementById('modal-desglose').classList.contains('active')) renderDesglose();
        if (document.getElementById('modal-historial').classList.contains('active')) renderHistorialDetallado();
    }
}

function aplicarTraducciones() {
    document.querySelectorAll('[data-i18n]').forEach(el => { const k = el.getAttribute('data-i18n'); if(t[k]) el.innerHTML = t[k]; });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { const k = el.getAttribute('data-i18n-ph'); if(t[k]) el.placeholder = t[k]; });
    const sel = document.getElementById('selector-idioma');
    if(sel) sel.value = langKey;
}

let db;
const dbName = "ControlGastoFamiliaDB";
window.userIdActual = null;
try {
    const preUid = localStorage.getItem('supermart_user_id');
    if (preUid && preUid.trim().length >= 5) window.userIdActual = preUid.trim();
} catch (e) {}
window.esperandoPrimeraDescarga = false;
try {
    const preVinc = localStorage.getItem('supermart_vinculando');
    if (preVinc === 'true') window.esperandoPrimeraDescarga = true;
} catch (e) {}

function persistirUserIdActual(uid) {
    if (!uid || typeof uid !== 'string' || uid.trim().length < 5) return;
    const limpio = uid.trim();
    window.userIdActual = limpio;
    try { localStorage.setItem('supermart_user_id', limpio); } catch (e) {}
    guardarSoloLocalDB('supermart_user_id', limpio);
}

function iniciarIndexedDB() {
    return new Promise((resolve) => {
        if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
        const req = indexedDB.open(dbName, 1);
        req.onupgradeneeded = e => { if (!e.target.result.objectStoreNames.contains('app_data')) e.target.result.createObjectStore('app_data'); };
        req.onsuccess = e => { db = e.target.result; resolve(db); };
        req.onerror = () => resolve(null);
    });
}

function guardarSoloLocalDB(clave, valor) {
    if (!db) return;
    try { db.transaction('app_data', 'readwrite').objectStore('app_data').put(valor, clave); } catch (e) {}
}

function guardarDatosDB(clave, valor) {
    guardarSoloLocalDB(clave, valor);
    if (window.sincronizarCloud) window.sincronizarCloud(clave, valor);
}

function obtenerDatoDB(clave) {
    return new Promise((resolve) => {
        if (!db) { resolve(null); return; }
        try {
            const req = db.transaction('app_data', 'readonly').objectStore('app_data').get(clave);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
    });
}

async function migrarLegacySiExiste(clave, parsearJson = false) {
    let val = await obtenerDatoDB(clave);
    if ((val === null || val === undefined) && localStorage.getItem(clave) !== null) {
        const raw = localStorage.getItem(clave);
        if (parsearJson) { try { val = JSON.parse(raw); } catch(e) { val = raw; } } else { val = raw; }
        guardarSoloLocalDB(clave, val);
    }
    return val;
}

const frecuentesBase = {
    'Fruta': [{ id_prod: 'prod_apples', nombre: 'Manzanas', precio: 2.20, super: '' }, { id_prod: 'prod_bananas', nombre: 'Plátanos', precio: 1.80, super: '' }],
    'Verdura': [{ id_prod: 'prod_tomatoes', nombre: 'Tomates', precio: 2.10, super: '' }, { id_prod: 'prod_lettuce', nombre: 'Lechuga', precio: 1.00, super: '' }],
    'Carne': [{ id_prod: 'prod_chicken_breast', nombre: 'Pechuga Pollo', precio: 6.50, super: '' }, { id_prod: 'prod_minced_meat', nombre: 'Carne Picada', precio: 5.00, super: '' }],
    'Limpieza': [{ id_prod: 'prod_detergent', nombre: 'Detergente', precio: 4.50, super: '' }, { id_prod: 'prod_floor_cleaner', nombre: 'Fregasuelos', precio: 1.80, super: '' }],
    'Leche': [{ id_prod: 'prod_pack_milk', nombre: 'Pack Leche 6L', precio: 6.90, super: '' }, { id_prod: 'prod_liter_milk', nombre: 'Litro Leche', precio: 1.15, super: '' }],
    'Pasta/Arroz': [{ id_prod: 'prod_lentils_can', nombre: 'Lentejas Bote', precio: 0.90, super: '' }, { id_prod: 'prod_chickpeas', nombre: 'Garbanzos', precio: 1.10, super: '' }],
    'Conservas': [{ id_prod: 'prod_olives_can', nombre: 'Aceitunas Bote', precio: 1.45, super: '' }, { id_prod: 'prod_tuna_can', nombre: 'Lata Atún', precio: 2.50, super: '' }]
};

function obtenerIdProductoBase(prod) {
    if (prod.id_prod) return prod.id_prod;
    if (prod.nombre) return mapaNombresBaseProductos[prod.nombre.toLowerCase().trim()] || null;
    return null;
}

function obtenerNombreProducto(prod) {
    const idDetectado = obtenerIdProductoBase(prod);
    return (idDetectado && i18n[langKey] && i18n[langKey][idDetectado]) ? i18n[langKey][idDetectado] : prod.nombre;
}

function normalizarClaveProducto(str) {
    return (str || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, ' ').trim();
}

function deduplicarHabitualesGlobal(mapaHab) {
    if (!mapaHab || typeof mapaHab !== 'object') return frecuentesBase;
    const limpio = {};
    for (let cat in mapaHab) {
        if (!Array.isArray(mapaHab[cat])) continue;
        const vistos = new Map();
        mapaHab[cat].forEach(p => {
            if (!p || !p.nombre) return;
            const nomNorm = normalizarClaveProducto(p.nombre);
            const nomVisNorm = normalizarClaveProducto(obtenerNombreProducto(p));
            const supNorm = normalizarClaveProducto(p.super || '');
            const claveExacta = `${nomNorm}__${supNorm}`;
            const claveGenerica = `${nomNorm}__`;
            const claveVisExacta = `${nomVisNorm}__${supNorm}`;

            let existente = vistos.get(claveExacta) || vistos.get(claveVisExacta);
            if (!existente && supNorm !== '' && vistos.has(claveGenerica)) {
                existente = vistos.get(claveGenerica);
                vistos.delete(claveGenerica);
                existente.super = p.super;
                vistos.set(claveExacta, existente);
            }

            if (!existente) {
                const copiaLimpia = { ...p, nombre: p.nombre.trim() };
                vistos.set(claveExacta, copiaLimpia);
            } else {
                if ((parseFloat(p.precio) || 0) > 0) existente.precio = parseFloat(p.precio);
                if (p.enCasa) existente.enCasa = true;
            }
        });
        limpio[cat] = Array.from(vistos.values());
    }
    return limpio;
}

function existeProductoEnFrecuentesCategoria(cat, nombreProducto, supermercadoObjetivo) {
    const lista = Array.isArray(habituales[cat]) ? habituales[cat] : [];
    const nomNorm = normalizarClaveProducto(nombreProducto);
    const supNorm = normalizarClaveProducto(supermercadoObjetivo || obtenerSupermercadoActivo());
    return lista.some(p => {
        if (!p || !p.nombre) return false;
        const pNorm = normalizarClaveProducto(p.nombre);
        const pVisNorm = normalizarClaveProducto(obtenerNombreProducto(p));
        const pSupNorm = normalizarClaveProducto(p.super || '');
        const mismoNombre = (pNorm === nomNorm || pVisNorm === nomNorm);
        const mismoAmbito = (pSupNorm === supNorm || pSupNorm === '');
        return mismoNombre && mismoAmbito;
    });
}

function deduplicarCarroActual(lista) {
    if (!Array.isArray(lista)) return [];
    const vistos = new Map();
    lista.forEach(item => {
        if (!item || !item.nombre) return;
        const idBase = obtenerIdProductoBase(item);
        const clave = idBase ? `id:${idBase}` : `nom:${normalizarClaveProducto(item.nombre)}`;
        if (!vistos.has(clave)) { vistos.set(clave, { ...item }); }
        else {
            const prev = vistos.get(clave);
            prev.unidades = (parseInt(prev.unidades) || 1) + (parseInt(item.unidades) || 1);
            if ((parseFloat(item.precioUnitario) || 0) > 0) prev.precioUnitario = parseFloat(item.precioUnitario);
            prev.total = prev.unidades * (parseFloat(prev.precioUnitario) || 0);
        }
    });
    return Array.from(vistos.values());
}

let habituales = frecuentesBase, limitePresupuesto = 150, carroActual = [], carrosPorSuper = {}, historialCompras = [], modoPasillos = false, categoriaActiva = '', uds = 1, fSize = 14, calcExpr = '';

function resolverSupermercadoActivo(candidato) {
    if (!Array.isArray(misSupermercados) || misSupermercados.length === 0) misSupermercados = ['Mercadona', 'Lidl', 'Carrefour'];
    if (candidato && candidato !== 'ALL') {
        const coincidente = misSupermercados.find(s => normalizarClaveProducto(s) === normalizarClaveProducto(candidato));
        if (coincidente) return coincidente;
        if (misSupermercados.length < MAX_SUPERMERCADOS) {
            misSupermercados.push(candidato.trim());
            return candidato.trim();
        }
    }
    return misSupermercados[0];
}

function obtenerSupermercadoActivo() {
    supermercadoFiltro = resolverSupermercadoActivo(supermercadoFiltro);
    return supermercadoFiltro;
}

function obtenerClaveCarroActivo() {
    return obtenerSupermercadoActivo();
}

function obtenerFrecuentesParaCategoriaConRespaldo(cat) {
    const listaCompleta = Array.isArray(habituales[cat]) ? habituales[cat] : [];
    const superAct = obtenerSupermercadoActivo();
    const propios = [];
    const respaldo = [];
    listaCompleta.forEach((prod, index) => {
        if (!prod) return;
        if (normalizarClaveProducto(prod.super || '') === normalizarClaveProducto(superAct)) {
            propios.push({ prod, index, esRespaldo: false });
        } else if (!prod.super || prod.super.trim() === '') {
            respaldo.push({ prod, index, esRespaldo: true });
        }
    });
    if (propios.length > 0) return propios;
    return respaldo;
}

function sanitizarMapaCarros(mapaRaw) {
    const limpio = {};
    if (mapaRaw && typeof mapaRaw === 'object' && !Array.isArray(mapaRaw)) {
        for (let k in mapaRaw) {
            if (Array.isArray(mapaRaw[k]) && k !== 'ALL') {
                limpio[k] = deduplicarCarroActual(mapaRaw[k]);
            }
        }
    }
    return limpio;
}

function cargarCarroDeSuperActivo() {
    const clave = obtenerClaveCarroActivo();
    if (!carrosPorSuper || typeof carrosPorSuper !== 'object') carrosPorSuper = {};
    if (!Array.isArray(carrosPorSuper[clave])) carrosPorSuper[clave] = [];
    carroActual = deduplicarCarroActual(carrosPorSuper[clave]);
    carrosPorSuper[clave] = carroActual;
}

function guardarCarroEnMapaActivo() {
    const clave = obtenerClaveCarroActivo();
    if (!carrosPorSuper || typeof carrosPorSuper !== 'object') carrosPorSuper = {};
    carrosPorSuper[clave] = carroActual;
}

function obtenerHistorialFiltradoPorSuper() {
    if (!Array.isArray(historialCompras)) return [];
    const filtroNorm = normalizarClaveProducto(obtenerSupermercadoActivo());
    return historialCompras.map((c, originalIndex) => ({ c, originalIndex })).filter(({ c }) => c && normalizarClaveProducto(c.supermercado || '') === filtroNorm);
}

function abrirRecordatorioSupermercado(config) {
    accionPendienteRecordatorio = config;
    const sel = document.getElementById('select-recordatorio-super');
    const superInicial = resolverSupermercadoActivo(config.superInicial || obtenerSupermercadoActivo());
    if (sel) {
        sel.innerHTML = misSupermercados.map(s => `<option value="${escaparHtml(s)}" ${s === superInicial ? 'selected' : ''}>${escaparHtml(s)}</option>`).join('');
        sel.value = superInicial;
    }
    actualizarTextoRecordatorioSuper();
    abrirModal('modal-recordatorio-super');
}

function actualizarTextoRecordatorioSuper() {
    if (!accionPendienteRecordatorio) return;
    const sel = document.getElementById('select-recordatorio-super');
    const box = document.getElementById('texto-recordatorio-super');
    const superElegido = sel ? sel.value : obtenerSupermercadoActivo();
    if (!box) return;
    if (accionPendienteRecordatorio.tipo === 'nuevo_frecuente') {
        const precioTxt = (parseFloat(accionPendienteRecordatorio.precio) || 0).toFixed(2) + '€';
        box.innerHTML = (t.rem_super_msg_single || 'Vas a registrar <strong>{prod}</strong> ({precio}) en <strong>{super}</strong>.')
            .replace('{prod}', escaparHtml(accionPendienteRecordatorio.nombre))
            .replace('{precio}', precioTxt)
            .replace('{super}', escaparHtml(superElegido));
    } else {
        const cant = accionPendienteRecordatorio.cantidad || 1;
        box.innerHTML = (t.rem_super_msg_batch || 'Vas a registrar <strong>{count} productos</strong> en <strong>{super}</strong>.')
            .replace('{count}', cant)
            .replace('{super}', escaparHtml(superElegido));
    }
}

function cancelarRecordatorioSuper() {
    accionPendienteRecordatorio = null;
    cerrarModal('modal-recordatorio-super');
}

function confirmarRecordatorioSuper() {
    const sel = document.getElementById('select-recordatorio-super');
    const superConfirmado = sel ? sel.value : obtenerSupermercadoActivo();
    const cfg = accionPendienteRecordatorio;
    accionPendienteRecordatorio = null;
    cerrarModal('modal-recordatorio-super');
    if (!cfg || !superConfirmado) return;

    if (cfg.tipo === 'nuevo_frecuente') {
        ejecutarGuardadoNuevoEnLista(cfg.nombre, cfg.precio, superConfirmado);
    } else if (cfg.tipo === 'importar_pegar') {
        ejecutarImportarTextoPegado(destinoPegadoPendiente, superConfirmado);
    } else if (cfg.tipo === 'importar_ticket') {
        ejecutarConfirmarImportacionTicket(superConfirmado);
    }
}

function calcularDistanciaMetros(lat1, lon1, lat2, lon2) {
    const R = 6371000, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

async function obtenerCoordenadasGPS(timeoutMs = 2500) {
    if (!('geolocation' in navigator)) return null;
    try { if (navigator.permissions && navigator.permissions.query) { const perm = await navigator.permissions.query({ name: 'geolocation' }); if (perm.state === 'denied') return null; } } catch (e) {}
    return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy || 50 }),
            () => resolve(null),
            { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 20000 }
        );
    });
}

function guardarCoordenadaSupermercado(nombreSuper, coords) {
    if (!nombreSuper || !coords || nombreSuper.toLowerCase() === 'supermercado') return;
    const claveReal = misSupermercados.find(s => s.toLowerCase() === nombreSuper.toLowerCase()) || nombreSuper;
    if (!ubicacionesSupermercados[claveReal]) ubicacionesSupermercados[claveReal] = [];
    const cercanoIdx = ubicacionesSupermercados[claveReal].findIndex(pt => calcularDistanciaMetros(pt.lat, pt.lng, coords.lat, coords.lng) < 70);
    if (cercanoIdx !== -1) ubicacionesSupermercados[claveReal][cercanoIdx] = { lat: coords.lat, lng: coords.lng, fecha: new Date().toISOString() };
    else { ubicacionesSupermercados[claveReal].push({ lat: coords.lat, lng: coords.lng, fecha: new Date().toISOString() }); if (ubicacionesSupermercados[claveReal].length > 8) ubicacionesSupermercados[claveReal].shift(); }
    guardarDatosDB('ubicaciones_supers_v340', ubicacionesSupermercados);
}

async function fijarUbicacionManualSuper(nombreSuper) {
    mostrarToast(t.geo_locating || '📍 Localizando supermercado por GPS...', 'info');
    const coords = await obtenerCoordenadasGPS(4500);
    if (!coords) { mostrarToast('⚠️ GPS', 'info'); return; }
    guardarCoordenadaSupermercado(nombreSuper, coords);
    renderListaSupersAjustes();
    mostrarToast((t.geo_saved_here || '📍 Ubicación GPS guardada para {super}').replace('{super}', nombreSuper), 'exito');
}

async function detectarSupermercadoAlPagar() {
    const badgeGeo = document.getElementById('geo-status-pagar'), inputSuper = document.getElementById('input-supermercado'), btnsRapidos = document.getElementById('botones-rapidos-pagar');
    const superAct = obtenerSupermercadoActivo();
    inputSuper.value = superAct;
    if (btnsRapidos) btnsRapidos.innerHTML = '';
    if (badgeGeo) { badgeGeo.style.display = 'flex'; badgeGeo.className = 'geo-badge-box'; badgeGeo.innerHTML = `<span>📍 ${escaparHtml(superAct)}</span>`; }
    const coords = await obtenerCoordenadasGPS(2200);
    if (coords && Object.keys(ubicacionesSupermercados).length > 0) {
        const candidatos = [];
        for (let sNombre in ubicacionesSupermercados) {
            let minDist = Infinity;
            (ubicacionesSupermercados[sNombre] || []).forEach(pt => { const d = calcularDistanciaMetros(coords.lat, coords.lng, pt.lat, pt.lng); if (d < minDist) minDist = d; });
            if (minDist <= RADIO_DETECCION_SUPER_M) candidatos.push({ nombre: sNombre, dist: Math.round(minDist) });
        }
        candidatos.sort((a, b) => a.dist - b.dist);
        if (candidatos.length === 1) {
            inputSuper.value = candidatos[0].nombre;
            if (badgeGeo) { badgeGeo.className = 'geo-badge-box'; badgeGeo.innerHTML = `<span>${(t.geo_detected_ok || '📍 Detectado por GPS: {super} ({dist}m)').replace('{super}', escaparHtml(candidatos[0].nombre)).replace('{dist}', candidatos[0].dist)}</span>`; }
        } else if (candidatos.length > 1 && btnsRapidos) {
            if (badgeGeo) { badgeGeo.className = 'geo-badge-box geo-duda'; badgeGeo.innerHTML = `<span>${(t.geo_doubt_multi || '⚠️ Hay {count} súpers cerca. Elige o escribe cuál es:').replace('{count}', candidatos.length)}</span>`; }
            btnsRapidos.innerHTML = candidatos.map(c => `<button class="btn-mini" style="font-size:12px; background:var(--azul); color:white;" onclick="document.getElementById('input-supermercado').value='${c.nombre.replace(/'/g, "\\'")}'">📍 ${escaparHtml(c.nombre)} (${c.dist}m)</button>`).join('');
        }
    }
}

function persistirSuperFiltro(valor) {
    supermercadoFiltro = resolverSupermercadoActivo(valor);
    try { localStorage.setItem('supermart_super_filtro', supermercadoFiltro); } catch (e) {}
    guardarDatosDB('supermart_super_filtro', supermercadoFiltro);
}

function renderBarraSupermercados() {
    const sel = document.getElementById('select-super-filtro'), btnTarjeta = document.getElementById('btn-tarjeta-header');
    if (!sel) return;
    supermercadoFiltro = resolverSupermercadoActivo(supermercadoFiltro);
    let html = '';
    misSupermercados.forEach(s => { const tieneFoto = tarjetasSupermercados && tarjetasSupermercados[s]; html += `<option value="${escaparHtml(s)}">${tieneFoto ? '💳' : '🏪'} ${escaparHtml(s)}</option>`; });
    sel.innerHTML = html;
    sel.value = supermercadoFiltro;
    sel.classList.add('active');
    if (btnTarjeta) {
        const tieneActual = Boolean(tarjetasSupermercados && tarjetasSupermercados[supermercadoFiltro]);
        btnTarjeta.classList.toggle('tiene-tarjeta', tieneActual);
    }
}

function seleccionarSuperFiltro(nombreSuper) {
    guardarCarroEnMapaActivo();
    persistirSuperFiltro(nombreSuper);
    renderBarraSupermercados();
    cargarCarroDeSuperActivo();
    if (categoriaActiva) {
        const nomCat = obtenerNombreCategoria(categoriaActiva);
        document.getElementById('modal-cat-titulo').innerText = `${nomCat} (${supermercadoFiltro})`;
        renderFrecuentes();
    }
    actualizar(true);
    if (document.getElementById('modal-desglose').classList.contains('active')) renderDesglose();
    if (document.getElementById('modal-historial').classList.contains('active')) renderHistorialDetallado();
    const udsCarroNuevo = carroActual.reduce((acc, item) => acc + (parseInt(item.unidades) || 1), 0);
    mostrarToast(udsCarroNuevo > 0 ? `🏪 ${supermercadoFiltro} · 🛒 ${udsCarroNuevo}` : `🏪 ${supermercadoFiltro}`, 'info');
}

function abrirTarjetasFidelizacion(superForzado = null) {
    const superObjetivo = superForzado || obtenerSupermercadoActivo();
    if (superObjetivo) mostrarVisorTarjetaUnica(superObjetivo); else mostrarGaleriaTarjetasStocard();
    abrirModal('modal-tarjetas');
}

function abrirTarjetaDesdePagar() {
    const superEscrito = document.getElementById('input-supermercado').value.trim();
    cerrarModal('modal-pagar');
    const coincidente = misSupermercados.find(s => s.toLowerCase() === superEscrito.toLowerCase());
    abrirTarjetasFidelizacion(coincidente || obtenerSupermercadoActivo());
}

function mostrarGaleriaTarjetasStocard() {
    document.getElementById('titulo-modal-tarjetas').innerText = t.loyalty_modal_title || '💳 Tarjetas de Supermercado';
    const cont = document.getElementById('contenido-modal-tarjetas');
    if (!misSupermercados || misSupermercados.length === 0) { cont.innerHTML = `<p style="text-align:center; font-size:13px;">${t.loyalty_empty || 'Aún no tienes tarjetas guardadas.'}</p>`; return; }
    cont.innerHTML = `<div class="grid-tarjetas-stocard">${misSupermercados.map(s => {
        const imgData = tarjetasSupermercados[s], safeS = s.replace(/'/g, "\\'");
        return `<div class="card-stocard-item ${imgData ? 'con-foto' : ''}" onclick="mostrarVisorTarjetaUnica('${safeS}')">${imgData ? `<img src="${imgData}" alt="${escaparHtml(s)}">` : `<div class="card-stocard-placeholder">💳</div>`}<strong style="font-size:13px;">${escaparHtml(s)}</strong><span style="font-size:10px; color:${imgData ? 'var(--verde)' : 'gray'}; font-weight:bold; margin-top:2px;">${imgData ? '✅ Lista' : '+ Foto'}</span></div>`;
    }).join('')}</div>`;
}

function mostrarVisorTarjetaUnica(nombreSuper) {
    document.getElementById('titulo-modal-tarjetas').innerText = `💳 ${nombreSuper}`;
    const cont = document.getElementById('contenido-modal-tarjetas'), imgData = tarjetasSupermercados[nombreSuper], safeS = nombreSuper.replace(/'/g, "\\'");
    cont.innerHTML = `${imgData ? `<div class="tarjeta-visor-blanco"><img src="${imgData}" alt="${escaparHtml(nombreSuper)}"></div>` : `<div style="text-align:center; padding:25px 10px; background:rgba(0,0,0,0.05); border-radius:12px; margin-bottom:10px;"><div style="font-size:38px; margin-bottom:6px;">💳</div><p style="margin:0; font-size:13px; font-weight:bold;">${escaparHtml(nombreSuper)}</p></div>`}<p style="font-size:11px; opacity:0.85; margin:6px 0 10px 0;">${t.loyalty_tip_box || '💡 Enseña el código al lector de caja. Pulsa abajo para cambiar o subir foto de la tarjeta:'}</p><div style="display:flex; flex-direction:column; gap:8px;"><button class="btn-mini" style="width:100%; padding:11px; background:var(--verde); color:white; font-size:13px;" onclick="iniciarSubidaFotoTarjeta('${safeS}')">${t.btn_upload_card || '📸 Foto / Captura de Tarjeta'}</button>${imgData ? `<button class="btn-mini" style="width:100%; padding:9px; background:var(--rojo); color:white; font-size:12px;" onclick="borrarTarjetaSuper('${safeS}')">${t.btn_delete_card || '🗑️ Borrar Tarjeta'}</button>` : ''}<button class="btn-mini" style="width:100%; padding:9px; background:rgba(0,0,0,0.12); color:var(--texto); font-size:12px;" onclick="mostrarGaleriaTarjetasStocard()">${t.btn_back_cards || '← Ver Todas las Tarjetas'}</button></div>`;
}

function iniciarSubidaFotoTarjeta(nombreSuper) {
    superDestinoFotoTarjeta = nombreSuper;
    const inp = document.getElementById('input-foto-tarjeta');
    if (inp) { inp.value = ''; inp.click(); }
}

function procesarFotoTarjeta(event) {
    const file = event.target.files[0];
    if (!file || !superDestinoFotoTarjeta) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas'), maxDim = 900;
            let w = img.width, h = img.height;
            if (w > maxDim || h > maxDim) { if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; } else { w = Math.round((w * maxDim) / h); h = maxDim; } }
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
            tarjetasSupermercados[superDestinoFotoTarjeta] = canvas.toDataURL('image/jpeg', 0.82);
            guardarSoloLocalDB('tarjetas_supers_v330', tarjetasSupermercados);
            renderBarraSupermercados(); renderListaSupersAjustes(); mostrarVisorTarjetaUnica(superDestinoFotoTarjeta); abrirModal('modal-tarjetas');
            mostrarToast(t.card_saved_ok || '💳 ¡Tarjeta guardada lista para caja!', 'exito');
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function borrarTarjetaSuper(nombreSuper) {
    delete tarjetasSupermercados[nombreSuper];
    guardarSoloLocalDB('tarjetas_supers_v330', tarjetasSupermercados);
    renderBarraSupermercados(); renderListaSupersAjustes(); mostrarVisorTarjetaUnica(nombreSuper); mostrarToast('🗑️', 'info');
}

function renderListaSupersAjustes() {
    const cont = document.getElementById('lista-supers-ajustes');
    if (!cont) return;
    cont.innerHTML = misSupermercados.map((s, idx) => {
        const tieneFoto = tarjetasSupermercados && tarjetasSupermercados[s], tieneGps = ubicacionesSupermercados && ubicacionesSupermercados[s] && ubicacionesSupermercados[s].length > 0, safeS = s.replace(/'/g, "\\'");
        return `<div class="super-item-ajustes"><span>${idx + 1}. ${escaparHtml(s)}</span><div style="display:flex; gap:4px;"><button class="btn-mini" style="padding:4px 7px; font-size:12px; background:${tieneGps ? 'var(--azul)' : 'rgba(0,0,0,0.1)'}; color:${tieneGps ? 'white' : '#333'};" onclick="fijarUbicacionManualSuper('${safeS}')">📍</button><button class="btn-mini" style="padding:4px 7px; font-size:12px; background:${tieneFoto ? 'var(--verde)' : 'rgba(0,0,0,0.1)'}; color:${tieneFoto ? 'white' : '#333'};" onclick="cerrarModal('modal-ajustes'); abrirTarjetasFidelizacion('${safeS}')">💳</button><button class="btn-mini" style="padding:4px 7px; font-size:12px;" onclick="renombrarSupermercado(${idx})">✏️</button><button class="btn-mini" style="padding:4px 7px; font-size:12px; background:var(--rojo); color:white;" onclick="eliminarSupermercado(${idx})">🗑️</button></div></div>`;
    }).join('');
}

function agregarSupermercado() {
    const input = document.getElementById('input-nuevo-super'), nombre = input.value.trim();
    if (!nombre || misSupermercados.length >= MAX_SUPERMERCADOS || misSupermercados.some(s => s.toLowerCase() === nombre.toLowerCase())) { mostrarToast("⚠️", 'info'); return; }
    misSupermercados.push(nombre); input.value = '';
    if (!carrosPorSuper[nombre]) carrosPorSuper[nombre] = [];
    guardarDatosDB('supermercados_v330', misSupermercados);
    guardarDatosDB('carros_por_super_v360', carrosPorSuper);
    renderListaSupersAjustes(); renderBarraSupermercados(); mostrarToast(`✓ ${nombre}`, 'exito');
}

function renombrarSupermercado(idx) {
    const anterior = misSupermercados[idx], nuevo = document.getElementById('input-nuevo-super').value.trim();
    if (!nuevo) { mostrarToast("ℹ️ ✏️", 'info'); return; }
    misSupermercados[idx] = nuevo;
    for (let cat in habituales) habituales[cat].forEach(p => { if (p.super === anterior) p.super = nuevo; });
    if (carrosPorSuper[anterior]) { carrosPorSuper[nuevo] = carrosPorSuper[anterior]; delete carrosPorSuper[anterior]; guardarDatosDB('carros_por_super_v360', carrosPorSuper); }
    if (tarjetasSupermercados[anterior]) { tarjetasSupermercados[nuevo] = tarjetasSupermercados[anterior]; delete tarjetasSupermercados[anterior]; guardarSoloLocalDB('tarjetas_supers_v330', tarjetasSupermercados); }
    if (ubicacionesSupermercados[anterior]) { ubicacionesSupermercados[nuevo] = ubicacionesSupermercados[anterior]; delete ubicacionesSupermercados[anterior]; guardarDatosDB('ubicaciones_supers_v340', ubicacionesSupermercados); }
    if (supermercadoFiltro === anterior) { persistirSuperFiltro(nuevo); }
    document.getElementById('input-nuevo-super').value = '';
    guardarDatosDB('supermercados_v330', misSupermercados); guardarDatosDB('habituales_v130', habituales);
    cargarCarroDeSuperActivo(); renderListaSupersAjustes(); renderBarraSupermercados(); actualizar(true); mostrarToast(`✏️ ${anterior} → ${nuevo}`, 'info');
}

function eliminarSupermercado(idx) {
    const borrado = misSupermercados[idx];
    misSupermercados.splice(idx, 1);
    if (misSupermercados.length === 0) misSupermercados = ['Mercadona', 'Lidl', 'Carrefour'];
    if (carrosPorSuper[borrado]) { delete carrosPorSuper[borrado]; guardarDatosDB('carros_por_super_v360', carrosPorSuper); }
    if (tarjetasSupermercados[borrado]) { delete tarjetasSupermercados[borrado]; guardarSoloLocalDB('tarjetas_supers_v330', tarjetasSupermercados); }
    if (ubicacionesSupermercados[borrado]) { delete ubicacionesSupermercados[borrado]; guardarDatosDB('ubicaciones_supers_v340', ubicacionesSupermercados); }
    if (supermercadoFiltro === borrado) { persistirSuperFiltro(misSupermercados[0]); cargarCarroDeSuperActivo(); }
    guardarDatosDB('supermercados_v330', misSupermercados); renderListaSupersAjustes(); renderBarraSupermercados(); actualizar(true); mostrarToast(`🗑️ ${borrado}`, 'info');
}

function poblarSelectSupermercados(selectId, valorSeleccionado) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const elegido = resolverSupermercadoActivo(valorSeleccionado || obtenerSupermercadoActivo());
    sel.innerHTML = misSupermercados.map(s => `<option value="${escaparHtml(s)}" ${elegido === s ? 'selected' : ''}>${escaparHtml(s)}</option>`).join('');
    sel.value = elegido;
}

function poblarSelectCategorias(selectId, catSeleccionada) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    sel.innerHTML = CATEGORIAS_MAESTRA.map(c => `<option value="${c.key}" ${c.key === catSeleccionada ? 'selected' : ''}>${escaparHtml(obtenerNombreCategoria(c.key))}</option>`).join('');
}

function toggleModoNoche() { document.body.classList.toggle('noche'); guardarSoloLocalDB('modo_noche', document.body.classList.contains('noche')); }
function toggleModoPasillos(activado) { modoPasillos = activado; guardarDatosDB('modo_pasillos_v270', modoPasillos); aplicarModoVista(); }

function aplicarModoVista() {
    const clasica = document.getElementById('vista-clasica'), pasillos = document.getElementById('vista-pasillos'), tabs = document.getElementById('contenedor-tabs'), sw = document.getElementById('switch-pasillos');
    if (sw) sw.checked = modoPasillos;
    if (modoPasillos) { clasica.style.display = 'none'; tabs.style.display = 'none'; pasillos.style.display = 'block'; }
    else { clasica.style.display = 'block'; tabs.style.display = 'flex'; pasillos.style.display = 'none'; }
    actualizar(true);
}

function setU(n, btn) { uds = n; document.querySelectorAll('.u-btn').forEach(b => b.classList.remove('active')); if(btn) btn.classList.add('active'); }
function ciclarTamanoLetra() {
    fSize = fSize < 16 ? 17 : (fSize < 19 ? 19 : 14);
    document.documentElement.style.setProperty('--fuente-btn', fSize + 'px');
    guardarSoloLocalDB('supermart_fsize', fSize);
    const btnAa = document.getElementById('btn-tamano-letra');
    if (btnAa) btnAa.innerText = fSize === 14 ? 'Aa' : (fSize === 17 ? 'Aa+' : 'Aa++');
}

function cambiarTab(n) {
    document.querySelectorAll('#contenedor-tabs .tab, #vista-clasica .pantalla').forEach(el => el.classList.remove('active'));
    document.getElementById('t' + n).classList.add('active');
    document.getElementById('p' + n).classList.add('active');
}

let toastTimeout = null;
function mostrarToast(msg, tipo = 'exito') {
    const tEl = document.getElementById('toast');
    tEl.innerText = msg; tEl.className = tipo === 'info' ? 'toast-info' : 'toast-exito'; tEl.style.display = 'block';
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { tEl.style.display = 'none'; }, 2100);
}

function sumar(nombre, precio, categoria, idProd = null, forzarAnadir = false) {
    const pNum = parseFloat(precio) || 0, idBase = idProd || mapaNombresBaseProductos[normalizarClaveProducto(nombre)] || null;
    const existente = carroActual.find(item => (idBase && item.id_prod === idBase) || normalizarClaveProducto(item.nombre) === normalizarClaveProducto(nombre));
    if (existente && !forzarAnadir && categoria !== 'Ajuste') {
        productoPendienteDuplicado = { nombre, precio: pNum, categoria, idProd: idBase, unidadesSumar: uds };
        document.getElementById('texto-duplicado-carro').innerHTML = (t.dup_cart_msg || 'Ya tienes <strong>{prod}</strong> ({qty} uds) en el carro. ¿Quieres añadir <strong>{add} uds</strong> más?').replace('{prod}', escaparHtml(obtenerNombreProducto(existente))).replace('{qty}', existente.unidades).replace('{add}', uds);
        abrirModal('modal-duplicado-carro');
        return;
    }
    if (existente) {
        existente.unidades += uds; if (pNum > 0) existente.precioUnitario = pNum; existente.total = existente.unidades * existente.precioUnitario;
        mostrarToast(`✓ ${obtenerNombreProducto(existente)}: ${existente.unidades}x`, 'exito');
    } else {
        const nuevoItem = { id: Date.now() + Math.random(), nombre, categoria, precioUnitario: pNum, unidades: uds, total: pNum * uds, cogido: false };
        if (idBase) nuevoItem.id_prod = idBase;
        carroActual.push(nuevoItem);
        mostrarToast(`✓ ${obtenerNombreProducto(nuevoItem)} (${uds}x)`, 'exito');
    }
    uds = 1; resetSelectorUds(); actualizar();
    if (categoriaActiva) renderFrecuentes();
    if(navigator.vibrate) navigator.vibrate(40);
}

function confirmarSumarDuplicado() {
    cerrarModal('modal-duplicado-carro');
    if (!productoPendienteDuplicado) return;
    const p = productoPendienteDuplicado; productoPendienteDuplicado = null; uds = p.unidadesSumar || 1;
    sumar(p.nombre, p.precio, p.categoria, p.idProd, true);
}

function sumarFrecuentePorIndice(index) {
    if (!habituales[categoriaActiva] || !habituales[categoriaActiva][index]) return;
    const prod = habituales[categoriaActiva][index];
    if (prod.enCasa) {
        prod.enCasa = false;
        guardarDatosDB('habituales_v130', habituales);
    }
    sumar(obtenerNombreProducto(prod), prod.precio, categoriaActiva, obtenerIdProductoBase(prod), false);
}

function toggleProductoEnCasa(index) {
    if (!habituales[categoriaActiva] || !habituales[categoriaActiva][index]) return;
    const prod = habituales[categoriaActiva][index];
    prod.enCasa = !prod.enCasa;
    const nombreMostrar = obtenerNombreProducto(prod);
    const idBase = obtenerIdProductoBase(prod);

    if (prod.enCasa) {
        const antes = carroActual.length;
        carroActual = carroActual.filter(c => {
            const mismoId = idBase && c.id_prod === idBase;
            const mismoNombre = normalizarClaveProducto(c.nombre) === normalizarClaveProducto(nombreMostrar) ||
                                normalizarClaveProducto(c.nombre) === normalizarClaveProducto(prod.nombre);
            return !(mismoId || mismoNombre);
        });
        const quitadoDelCarro = carroActual.length < antes;
        guardarDatosDB('habituales_v130', habituales);
        actualizar();
        renderFrecuentes();
        mostrarToast(quitadoDelCarro ? `🏠 ${nombreMostrar} en casa (quitado del carro)` : `🏠 ${nombreMostrar} en casa`, 'exito');
    } else {
        guardarDatosDB('habituales_v130', habituales);
        renderFrecuentes();
        mostrarToast(`↩️ ${nombreMostrar} marcado como agotado`, 'info');
    }
    if (navigator.vibrate) navigator.vibrate(30);
}

function cambiarUnidadesCarro(id, delta) {
    const item = carroActual.find(p => p.id === id);
    if (!item) return;
    const nuevasUds = (parseInt(item.unidades) || 1) + delta;
    if (nuevasUds <= 0) { eliminarDelCarro(id); return; }
    item.unidades = nuevasUds; item.total = item.unidades * (parseFloat(item.precioUnitario) || 0);
    actualizar(); renderDesglose();
    if (categoriaActiva) renderFrecuentes();
    if (navigator.vibrate) navigator.vibrate(25);
}

function editarPrecioDirectoCarro(id, nuevoValorStr) {
    const item = carroActual.find(p => p.id === id);
    if (!item) return;
    const pNum = parseFloat(String(nuevoValorStr).replace(',', '.'));
    if (isNaN(pNum) || pNum < 0) return;
    item.precioUnitario = pNum; item.total = item.unidades * item.precioUnitario;
    actualizar(); renderDesglose(); mostrarToast(`✏️ ${obtenerNombreProducto(item)} (${pNum.toFixed(2)}€)`, 'info');
}

function toggleCogido(id) {
    const item = carroActual.find(p => p.id === id);
    if (item) { item.cogido = !item.cogido; actualizar(); renderDesglose(); if(navigator.vibrate) navigator.vibrate(30); }
}

function deshacer() { if (carroActual.length > 0) { carroActual.pop(); actualizar(); if (categoriaActiva) renderFrecuentes(); if(navigator.vibrate) navigator.vibrate(60); } }
function eliminarDelCarro(id) { carroActual = carroActual.filter(item => item.id !== id); actualizar(); renderDesglose(); if (categoriaActiva) renderFrecuentes(); }
function resetSelectorUds() { document.querySelectorAll('.u-btn').forEach(b => b.classList.remove('active')); const u1 = document.querySelectorAll('.u-btn'); if(u1.length > 0) u1[0].classList.add('active'); }
function calcularTotal() { return carroActual.reduce((acc, item) => acc + (parseFloat(item.total) || 0), 0); }

function actualizar(soloLocal = false) {
    const total = calcularTotal();
    const superAct = obtenerSupermercadoActivo();
    guardarCarroEnMapaActivo();
    if (soloLocal) {
        guardarSoloLocalDB('carros_por_super_v360', carrosPorSuper);
        guardarSoloLocalDB('carro_temp', carroActual);
    } else {
        guardarDatosDB('carros_por_super_v360', carrosPorSuper);
        guardarDatosDB('carro_temp', carroActual);
    }
    const badgeCarro = document.getElementById('badge-total-carro'), btnCarroHeader = document.getElementById('btn-carro-principal');
    const totalUdsCarro = carroActual.reduce((acc, item) => acc + (parseInt(item.unidades) || 1), 0);
    if (badgeCarro) badgeCarro.innerText = totalUdsCarro;
    if (btnCarroHeader) btnCarroHeader.classList.toggle('con-items', totalUdsCarro > 0);
    document.getElementById('total').innerText = total.toFixed(2) + '€';
    document.getElementById('status').innerText = `${superAct} · ${t.budget_limit_label.replace(' (€):', '') || 'Límite'}: ${limitePresupuesto.toFixed(2)}€`;
    const porc = (total / limitePresupuesto) * 100, barra = document.getElementById('barra-progreso');
    barra.style.width = Math.min(porc, 100) + "%";
    barra.style.background = porc > 90 ? "var(--rojo)" : (porc > 70 ? "#f1c40f" : "var(--verde)");

    const hTxt = document.getElementById('hist-list-texto');
    if (hTxt) {
        const listaHistFiltrada = obtenerHistorialFiltradoPorSuper();
        if (listaHistFiltrada.length > 0) {
            const ultima = listaHistFiltrada[0].c;
            hTxt.innerHTML = `<b>${t.last_purchase_lbl || 'Última compra'} (${escaparHtml(ultima.supermercado || superAct)} - ${escaparHtml(ultima.fecha || '')}):</b> ${(parseFloat(ultima.total) || 0).toFixed(2)}€ <br><small style="opacity:0.85;">${t.tap_view_list || 'Toca para ver la lista'}</small>`;
        } else {
            hTxt.innerHTML = `<b>${t.last_purchase_lbl || 'Última compra'} (${escaparHtml(superAct)}):</b> ${t.no_recent_purchases || 'Sin compras recientes guardadas.'}`;
        }
    }

    const subtotales = {}, categoriasConCero = new Set();
    for (let cat in habituales) {
        const listaCat = obtenerFrecuentesParaCategoriaConRespaldo(cat);
        if (listaCat.some(({ prod }) => parseFloat(prod.precio) === 0)) categoriasConCero.add(cat);
    }
    carroActual.forEach(item => {
        if ((parseFloat(item.precioUnitario) || 0) === 0 || item.total === 0) categoriasConCero.add(item.categoria);
        subtotales[item.categoria] = (subtotales[item.categoria] || 0) + item.total;
    });
    document.querySelectorAll('.subtotal-tag').forEach(tag => {
        const cat = tag.id.replace('sub-', '').replace('subp-', '');
        if (categoriasConCero.has(cat)) { tag.innerText = '⚠️ 0.00€'; tag.style.color = 'var(--rojo)'; tag.style.background = 'rgba(192, 57, 43, 0.25)'; }
        else { tag.innerText = (subtotales[cat] || 0).toFixed(2) + '€'; tag.style.color = 'var(--azul)'; tag.style.background = 'rgba(255, 255, 255, 0.7)'; }
    });
    calcularGastoMensual();
}

function calcularGastoMensual() {
    const mesActual = new Date().getMonth(), anioActual = new Date().getFullYear();
    let totalMes = 0;
    obtenerHistorialFiltradoPorSuper().forEach(({ c }) => {
        if (!c || !c.fecha) return;
        const partes = c.fecha.split('/');
        if(partes.length >= 3) {
            let anio = parseInt(partes[2].length === 2 ? '20' + partes[2] : partes[2]), mes = parseInt(partes[1]) - 1;
            if(mes === mesActual && anio === anioActual) totalMes += (parseFloat(c.total) || 0);
        }
    });
    const el = document.getElementById('resumen-gasto-mes'), superAct = obtenerSupermercadoActivo();
    if(el) el.innerHTML = `📊 ${t.month_spent_lbl || 'Gasto acumulado este mes'} (${escaparHtml(superAct)}): <strong>${totalMes.toFixed(2)}€</strong>`;
}

function normalizarTextoBusqueda(str) { return str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); }

function limpiarBuscador() {
    const inp = document.getElementById('buscador'), btnClear = document.getElementById('btn-limpiar-buscador'), sugBox = document.getElementById('sugerencias');
    if (inp) inp.value = ''; if (btnClear) btnClear.style.display = 'none'; if (sugBox) sugBox.style.display = 'none';
}

function anadirDirectoDesdeBuscador(nombre, precio, categoria, idProd = null) { limpiarBuscador(); uds = 1; sumar(nombre, precio, categoria, idProd, false); }

function filtrarProductos() {
    const rawTxt = document.getElementById('buscador').value, btnClear = document.getElementById('btn-limpiar-buscador');
    if (btnClear) btnClear.style.display = rawTxt.length > 0 ? 'flex' : 'none';
    const txt = normalizarTextoBusqueda(rawTxt), sugBox = document.getElementById('sugerencias');
    sugBox.innerHTML = '';
    if(txt === '') { sugBox.style.display = 'none'; return; }

    const superAct = obtenerSupermercadoActivo();
    let candidatos = [];
    for (let cat in habituales) {
        obtenerFrecuentesParaCategoriaConRespaldo(cat).forEach(({ prod, esRespaldo }) => {
            const nombreVisual = obtenerNombreProducto(prod), normVisual = normalizarTextoBusqueda(nombreVisual), normOrig = normalizarTextoBusqueda(prod.nombre);
            if(normVisual.includes(txt) || normOrig.includes(txt)) {
                let score = (!esRespaldo ? 20 : 5) + (normVisual.startsWith(txt) ? 6 : 0) + (cat !== 'Papel/Varios' ? 2 : 0);
                candidatos.push({ ...prod, nombreVisual, categoria: cat, score, esRespaldo });
            }
        });
    }
    candidatos.sort((a, b) => b.score - a.score);
    const unicosPorNombre = new Map();
    candidatos.forEach(item => { const clave = normalizarTextoBusqueda(item.nombreVisual); if (!unicosPorNombre.has(clave)) unicosPorNombre.set(clave, item); });
    const coincidenciasLimpias = Array.from(unicosPorNombre.values()).slice(0, 5);
    sugBox.style.display = 'block';

    coincidenciasLimpias.forEach(item => {
        const div = document.createElement('div'); div.className = 'sugerencia-item';
        const superTag = item.esRespaldo ? ` · <small style="color:gray;">${t.general_super || 'Respaldo'}</small>` : ` · <small style="color:var(--azul);">${escaparHtml(superAct)}</small>`;
        const precioTag = item.precio > 0 ? ` · <strong>${parseFloat(item.precio).toFixed(2)}€</strong>` : '';
        const safeNom = item.nombreVisual.replace(/'/g, "\\'"), idP = obtenerIdProductoBase(item);
        const safeIdArg = idP ? `'${idP}'` : 'null';
        div.innerHTML = `<div class="sugerencia-texto" onclick="limpiarBuscador(); abrirCategoria('${item.categoria}');"><span>${escaparHtml(item.nombreVisual)}</span><br><small style="color:#666;">${escaparHtml(obtenerNombreCategoria(item.categoria))}${superTag}${precioTag}</small></div><div class="sugerencia-acciones"><button type="button" class="btn-sug-carro" onclick="anadirDirectoDesdeBuscador('${safeNom}', ${parseFloat(item.precio) || 0}, '${item.categoria}', ${safeIdArg})">${t.btn_add_cart_short || '+ Carro'}</button><button type="button" class="btn-sug-ver" onclick="limpiarBuscador(); abrirCategoria('${item.categoria}');">${t.search_view_btn || 'Ver'}</button></div>`;
        sugBox.appendChild(div);
    });

    const catSugerida = detectarCategoriaInteligente(rawTxt);
    const divAdd = document.createElement('div'); divAdd.className = 'sugerencia-item'; divAdd.style.background = 'rgba(44, 94, 138, 0.06)';
    const nombreLimpio = rawTxt.trim().charAt(0).toUpperCase() + rawTxt.trim().slice(1), safeLimpio = nombreLimpio.replace(/'/g, "\\'");
    divAdd.innerHTML = `<div class="sugerencia-texto" onclick="limpiarBuscador(); abrirCategoria('${catSugerida}');"><strong style="color:var(--azul);">"${escaparHtml(nombreLimpio)}"</strong> → <small>${escaparHtml(obtenerNombreCategoria(catSugerida))}</small><br><small style="color:#666;">${coincidenciasLimpias.length === 0 ? (t.search_not_found || 'Pulsa + Carro para añadirlo directo.') : (t.btn_add_cart_short || '+ Carro')}</small></div><div class="sugerencia-acciones"><button type="button" class="btn-sug-carro" onclick="anadirDirectoDesdeBuscador('${safeLimpio}', 0, '${catSugerida}', null)">${t.btn_add_cart_short || '+ Carro'}</button><button type="button" class="btn-sug-ver" onclick="limpiarBuscador(); abrirCategoria('${catSugerida}');">${t.search_open_btn || 'Abrir'}</button></div>`;
    sugBox.appendChild(divAdd);
}

function abrirModalPegarTexto() {
    document.getElementById('textarea-pegar-lista').value = '';
    document.getElementById('preview-pegar-contenedor').style.display = 'none';
    itemsPegadosDetectados = [];
    poblarSelectSupermercados('select-super-pegar', obtenerSupermercadoActivo());
    abrirModal('modal-pegar-texto');
}

async function pegarDesdePortapapeles() {
    try {
        if (navigator.clipboard && navigator.clipboard.readText) {
            const txt = await navigator.clipboard.readText();
            if (txt && txt.trim()) { document.getElementById('textarea-pegar-lista').value = txt; analizarTextoPegado(); return; }
        }
    } catch (e) {}
    mostrarToast('📋', 'info');
}

function analizarTextoPegado() {
    const raw = document.getElementById('textarea-pegar-lista').value || '';
    if (!raw.trim()) { mostrarToast(t.paste_empty_warn || 'Pega o escribe algún producto primero', 'info'); return; }
    let fragmentos = [];
    raw.split(/\r?\n/).forEach(linea => {
        const l = linea.trim();
        if (!l) return;
        const tienePrecio = /\d+[.,]\d{2}/.test(l);
        if (!tienePrecio && l.includes(',')) l.split(',').forEach(p => { if (p.trim()) fragmentos.push(p.trim()); });
        else if (!tienePrecio && l.includes(';')) l.split(';').forEach(p => { if (p.trim()) fragmentos.push(p.trim()); });
        else fragmentos.push(l);
    });

    const descartables = ['total', 'subtotal', 'iva', 'base', 'cuota', 'tarjeta', 'efectivo', 'cambio', 'entrega', 'importe', 'descuento', 'dto', 'ahorro', 'factura', 'ticket', 'cliente', 'tel:', 'cif', 'nif', 'fecha', 'hora', 'atendido', 'caja', 'operacion', 'gracias'];
    itemsPegadosDetectados = [];
    fragmentos.forEach(frag => {
        let linea = frag.replace(/^[\-\*\•\d]+[\.\)\-]\s+/, '').trim();
        if (linea.length < 2) return;
        const low = linea.toLowerCase();
        if (descartables.some(d => low.startsWith(d) || low.includes('total factura') || low.includes('base imponible'))) return;
        let precio = 0, nombre = linea;
        const matchPrecio = linea.match(/(\d+[.,]\d{2})\s*€?$/);
        if (matchPrecio) {
            precio = parseFloat(matchPrecio[1].replace(',', '.')) || 0;
            nombre = linea.substring(0, matchPrecio.index).trim();
        }
        let cant = 1;
        const matchCant = nombre.match(/^(\d+)\s*[xX\*]?\s+(.+)$/);
        if (matchCant && parseInt(matchCant[1]) > 0 && parseInt(matchCant[1]) < 30 && !/^\d+\s*(l|ml|g|kg|cl)\b/i.test(nombre)) {
            cant = parseInt(matchCant[1]); nombre = matchCant[2].trim();
        }
        nombre = nombre.replace(/\s+\d+[.,]\d{2}\s*(€\/kg|\/kg|€\/u)?$/i, '').replace(/[\-\:\;\,]+$/, '').trim();
        if (nombre.length < 2 || !/[a-zA-ZáéíóúÁÉÍÓÚñÑçÇ]/.test(nombre)) return;
        nombre = nombre.charAt(0).toUpperCase() + nombre.slice(1);
        itemsPegadosDetectados.push({ nombre, precio, cant, cat: detectarCategoriaInteligente(nombre) });
    });

    if (itemsPegadosDetectados.length === 0) { mostrarToast(t.paste_empty_warn || 'Pega o escribe algún producto primero', 'info'); return; }
    document.getElementById('preview-pegar-contenedor').style.display = 'block';
    renderPreviewItemsPegados();
}

function renderPreviewItemsPegados() {
    const cont = document.getElementById('lista-pegar-detectados'), cnt = document.getElementById('contador-pegar-detectados');
    if (cnt) cnt.innerText = itemsPegadosDetectados.length;
    if (!cont) return;
    cont.innerHTML = itemsPegadosDetectados.map((it, i) => `<div style="display:flex; justify-content:space-between; align-items:center; gap:5px; padding:5px 2px; border-bottom:1px solid rgba(0,0,0,0.06);"><div style="flex:1; min-width:0;"><strong>${it.cant > 1 ? it.cant + 'x ' : ''}${escaparHtml(it.nombre)}</strong><br><select onchange="itemsPegadosDetectados[${i}].cat=this.value" style="font-size:10px; padding:1px 3px; border-radius:4px; border:1px solid #bbb; margin-top:2px;">${CATEGORIAS_MAESTRA.map(c => `<option value="${c.key}" ${c.key === it.cat ? 'selected' : ''}>${escaparHtml(obtenerNombreCategoria(c.key))}</option>`).join('')}</select></div><span style="font-weight:bold; color:var(--azul); font-size:12px;">${it.precio > 0 ? it.precio.toFixed(2) + '€' : '0.00€'}</span><button onclick="itemsPegadosDetectados.splice(${i},1); renderPreviewItemsPegados();" style="background:none; border:none; color:var(--rojo); font-weight:bold; cursor:pointer;">✕</button></div>`).join('');
}

function importarTextoPegado(destino) {
    if (itemsPegadosDetectados.length === 0) return;
    const superElegido = document.getElementById('select-super-pegar').value || obtenerSupermercadoActivo();
    destinoPegadoPendiente = destino;
    abrirRecordatorioSupermercado({
        tipo: 'importar_pegar',
        cantidad: itemsPegadosDetectados.length,
        superInicial: superElegido
    });
}

function ejecutarImportarTextoPegado(destino, superElegido) {
    if (itemsPegadosDetectados.length === 0) return;
    if (destino === 'carro') {
        if (superElegido !== obtenerSupermercadoActivo()) {
            guardarCarroEnMapaActivo();
            persistirSuperFiltro(superElegido);
            renderBarraSupermercados();
            cargarCarroDeSuperActivo();
        }
        itemsPegadosDetectados.forEach(it => {
            const pNum = parseFloat(it.precio) || 0, cNum = parseInt(it.cant) || 1;
            const existente = carroActual.find(c => normalizarClaveProducto(c.nombre) === normalizarClaveProducto(it.nombre));
            if (existente) { existente.unidades += cNum; if (pNum > 0) existente.precioUnitario = pNum; existente.total = existente.unidades * existente.precioUnitario; }
            else carroActual.push({ id: Date.now() + Math.random(), nombre: it.nombre, categoria: it.cat, precioUnitario: pNum, unidades: cNum, total: pNum * cNum, cogido: false });
        });
        actualizar(); cerrarModal('modal-pegar-texto'); mostrarToast(`🛒 +${itemsPegadosDetectados.length} (${superElegido})`, 'exito');
    } else {
        let agregados = 0, actualizados = 0;
        itemsPegadosDetectados.forEach(it => {
            if (!habituales[it.cat]) habituales[it.cat] = [];
            const existe = habituales[it.cat].find(h => normalizarClaveProducto(h.nombre) === normalizarClaveProducto(it.nombre) && normalizarClaveProducto(h.super || '') === normalizarClaveProducto(superElegido));
            if (existe) { if (it.precio > 0) { existe.precio = it.precio; actualizados++; } }
            else { habituales[it.cat].push({ nombre: it.nombre, precio: it.precio || 0, super: superElegido }); agregados++; }
        });
        guardarDatosDB('habituales_v130', habituales); actualizar(); cerrarModal('modal-pegar-texto');
        mostrarToast(`📌 +${agregados} · 🔄 ${actualizados} (${superElegido})`, 'exito');
    }
    if (categoriaActiva) renderFrecuentes();
}

function abrirModal(id) {
    document.getElementById(id).classList.add('active');
    if (id === 'modal-desglose') renderDesglose();
    if (id === 'modal-historial') renderHistorialDetallado();
    if (id === 'modal-pagar') detectarSupermercadoAlPagar();
    if (id === 'modal-ajustes') {
        document.getElementById('input-limite').value = limitePresupuesto;
        document.getElementById('selector-idioma').value = langKey;
        if (window.userIdActual) document.getElementById('clave-uid-display').value = window.userIdActual;
        renderListaSupersAjustes(); calcularGastoMensual();
    }
}

function cerrarModal(id) { document.getElementById(id).classList.remove('active'); }
function confirmarTutorial() { guardarSoloLocalDB('tutorial_visto_v120', true); cerrarModal('modal-tutorial'); }
function cerrarModalNovedades() { guardarSoloLocalDB('novedades_visto_' + VERSION_ACTUAL, true); cerrarModal('modal-novedades'); }
function abrirHistorialDirecto() { cerrarModal('modal-ajustes'); abrirModal('modal-historial'); }

function abrirCategoria(cat) {
    categoriaActiva = cat;
    document.getElementById('modal-cat-titulo').innerText = `${obtenerNombreCategoria(cat)} (${obtenerSupermercadoActivo()})`;
    poblarSelectSupermercados('nuevo-super', obtenerSupermercadoActivo());
    poblarSelectCategorias('select-cambiar-cat-modal', cat);
    renderFrecuentes(); abrirModal('modal-cat');
}

function cambiarCategoriaDesdeModal(nuevaCat) {
    if (!nuevaCat || nuevaCat === categoriaActiva) return;
    categoriaActiva = nuevaCat;
    document.getElementById('modal-cat-titulo').innerText = `${obtenerNombreCategoria(nuevaCat)} (${obtenerSupermercadoActivo()})`;
    renderFrecuentes();
}

function renderFrecuentes() {
    const lista = document.getElementById('lista-frecuentes'); lista.innerHTML = '';
    const superAct = obtenerSupermercadoActivo();
    const registros = obtenerFrecuentesParaCategoriaConRespaldo(categoriaActiva);

    if (registros.length === 0) {
        lista.innerHTML = `<p style="font-size:12px; text-align:center; color:gray; padding:8px;">${t.no_prod_super_msg || 'No hay productos guardados para este supermercado en esta categoría.'}</p>`;
        return;
    }

    registros.forEach(({ prod, index, esRespaldo }) => {
        const nombreMostrar = obtenerNombreProducto(prod);
        const idBase = obtenerIdProductoBase(prod);
        const enCasa = Boolean(prod.enCasa);
        const itemEnCarro = carroActual.find(c => (idBase && c.id_prod === idBase) || normalizarClaveProducto(c.nombre) === normalizarClaveProducto(nombreMostrar) || normalizarClaveProducto(c.nombre) === normalizarClaveProducto(prod.nombre));
        const badgeCarro = (!enCasa && itemEnCarro) ? `<span class="badge-en-carro">(${t.in_cart_badge || 'en carro:'} ${itemEnCarro.unidades})</span>` : '';
        const badgeEnCasa = enCasa ? `<span class="badge-en-casa">🏠 En casa</span>` : '';
        const badgeSuper = esRespaldo ? `<span class="badge-respaldo-tag">${t.general_super || 'Respaldo / General'}</span>` : `<span class="badge-super-tag">${escaparHtml(superAct)}</span>`;
        const esCero = parseFloat(prod.precio) === 0;
        const estiloBadgePrecio = esCero ? 'background: var(--rojo);' : 'background: var(--azul);';
        const div = document.createElement('div');
        div.className = 'item-habitual-card' + (enCasa ? ' en-casa' : '');
        const btnEnCasaClass = enCasa ? 'btn-mini btn-en-casa-activo' : 'btn-mini';
        const btnEnCasaTitle = enCasa ? 'Quitar marca En casa' : 'Marcar como En casa';
        div.innerHTML = `<div class="item-habitual-info" onclick="sumarFrecuentePorIndice(${index})" style="cursor:pointer;"><div>${badgeEnCasa}${badgeCarro}<strong>${escaparHtml(nombreMostrar)}</strong>${badgeSuper}</div><span class="item-habitual-precio-badge" style="${estiloBadgePrecio}">${(parseFloat(prod.precio) || 0).toFixed(2)}€ ${esCero ? '⚠️' : ''}</span></div><div class="item-habitual-acciones"><button class="${btnEnCasaClass}" style="font-size:12px;" onclick="toggleProductoEnCasa(${index})" title="${btnEnCasaTitle}">🏠</button><button class="btn-mini" style="font-size:12px;" onclick="abrirModalEditarHabitual(${index})">✏️</button><button class="btn-mini" style="background:var(--rojo); color:white; font-size:12px;" onclick="borrarHabitual(${index})">🗑️</button></div>`;
        lista.appendChild(div);
    });
}

function abrirModalMoverCat(index) {
    if (!habituales[categoriaActiva] || !habituales[categoriaActiva][index]) return;
    const prod = habituales[categoriaActiva][index];
    document.getElementById('mover-cat-index').value = index;
    document.getElementById('mover-cat-nombre').innerText = obtenerNombreProducto(prod);
    poblarSelectCategorias('select-destino-categoria', categoriaActiva);
    abrirModal('modal-mover-cat');
}

function ejecutarMoverCategoria() {
    const idx = parseInt(document.getElementById('mover-cat-index').value), catDest = document.getElementById('select-destino-categoria').value;
    if (isNaN(idx) || !catDest || !habituales[categoriaActiva] || !habituales[categoriaActiva][idx]) return;
    if (catDest !== categoriaActiva) {
        const prod = habituales[categoriaActiva].splice(idx, 1)[0];
        if (!habituales[catDest]) habituales[catDest] = [];
        habituales[catDest].push(prod);
        guardarDatosDB('habituales_v130', habituales); actualizar();
        mostrarToast((t.moved_cat_toast || '📂 Movido a {cat}').replace('{cat}', obtenerNombreCategoria(catDest)), 'exito');
    }
    cerrarModal('modal-mover-cat'); renderFrecuentes();
}

function abrirModalEditarHabitual(index) {
    const prod = habituales[categoriaActiva][index];
    document.getElementById('edit-hab-index').value = index;
    document.getElementById('edit-hab-nombre').value = obtenerNombreProducto(prod);
    document.getElementById('edit-hab-precio').value = (parseFloat(prod.precio) || 0).toFixed(2);
    poblarSelectCategorias('edit-hab-cat', categoriaActiva);
    poblarSelectSupermercados('edit-hab-super', prod.super || obtenerSupermercadoActivo());
    abrirModal('modal-editar-habitual');
}

function guardarEdicionHabitual() {
    const idx = parseInt(document.getElementById('edit-hab-index').value), nuevoNom = document.getElementById('edit-hab-nombre').value.trim(), nuevoPre = parseFloat(document.getElementById('edit-hab-precio').value), nuevaCat = document.getElementById('edit-hab-cat').value, nuevoSuper = document.getElementById('edit-hab-super').value;
    if (nuevoNom && !isNaN(nuevoPre) && nuevoPre >= 0 && habituales[categoriaActiva][idx]) {
        const prodActual = habituales[categoriaActiva][idx];
        const prevEnCasa = Boolean(prodActual.enCasa);
        if (nuevaCat && nuevaCat !== categoriaActiva) {
            habituales[categoriaActiva].splice(idx, 1);
            if (!habituales[nuevaCat]) habituales[nuevaCat] = [];
            habituales[nuevaCat].push({ nombre: nuevoNom, precio: nuevoPre, super: nuevoSuper, enCasa: prevEnCasa });
            mostrarToast((t.moved_cat_toast || '📂 Movido a {cat}').replace('{cat}', obtenerNombreCategoria(nuevaCat)), 'exito');
        } else {
            habituales[categoriaActiva][idx] = { nombre: nuevoNom, precio: nuevoPre, super: nuevoSuper, enCasa: prevEnCasa };
            mostrarToast(`✓ ${nuevoNom}`, 'exito');
        }
        guardarDatosDB('habituales_v130', habituales); actualizar(); cerrarModal('modal-editar-habitual'); renderFrecuentes();
    }
}

function borrarHabitual(index) { habituales[categoriaActiva].splice(index, 1); guardarDatosDB('habituales_v130', habituales); renderFrecuentes(); actualizar(); }

function solicitarGuardarNuevoEnLista() {
    const nom = document.getElementById('nuevo-nombre').value.trim();
    const rawPre = document.getElementById('nuevo-precio').value.trim();
    const pre = rawPre === '' ? 0 : parseFloat(rawPre);
    const sup = document.getElementById('nuevo-super').value || obtenerSupermercadoActivo();
    if (!nom || isNaN(pre) || pre < 0) return;
    if (existeProductoEnFrecuentesCategoria(categoriaActiva, nom, sup)) {
        mostrarToast((t.dup_freq_warn || '⚠️ «{prod}» ya está guardado en esta lista de frecuentes.').replace('{prod}', nom), 'info');
        return;
    }
    abrirRecordatorioSupermercado({
        tipo: 'nuevo_frecuente',
        nombre: nom,
        precio: pre,
        superInicial: sup
    });
}

function ejecutarGuardadoNuevoEnLista(nom, pre, sup) {
    if (!nom || isNaN(pre) || pre < 0) return;
    if (existeProductoEnFrecuentesCategoria(categoriaActiva, nom, sup)) {
        mostrarToast((t.dup_freq_warn || '⚠️ «{prod}» ya está guardado en esta lista de frecuentes.').replace('{prod}', nom), 'info');
        return;
    }
    if (!habituales[categoriaActiva]) habituales[categoriaActiva] = [];
    habituales[categoriaActiva].push({ nombre: nom, precio: pre, super: sup, enCasa: false });
    guardarDatosDB('habituales_v130', habituales);
    document.getElementById('nuevo-nombre').value = '';
    document.getElementById('nuevo-precio').value = '';
    renderFrecuentes(); actualizar();
    mostrarToast(`📌 ${nom} (${sup})`, 'exito');
}

function renderDesglose() {
    const cont = document.getElementById('lista-carro'), tituloEl = document.getElementById('titulo-modal-carro'), superAct = obtenerSupermercadoActivo();
    if (tituloEl) tituloEl.innerText = `${t.cart_title || '🛒 Productos en el Carro'} · ${superAct}`;
    cont.innerHTML = '';
    if (carroActual.length === 0) { cont.innerHTML = `<p style="text-align:center;">${t.cart_empty_msg || 'El carro está vacío.'} (${escaparHtml(superAct)})</p>`; return; }
    const totalItems = carroActual.length, cogidosItems = carroActual.filter(i => i.cogido).length;
    const progDiv = document.createElement('div'); progDiv.className = 'carro-progreso-barra';
    progDiv.innerHTML = `<span>${t.cart_progress_lbl || 'En cesta física:'} <strong>${cogidosItems}/${totalItems}</strong></span><span style="color:${cogidosItems === totalItems ? 'var(--verde)' : 'var(--azul)'};">${Math.round((cogidosItems / totalItems) * 100)}%</span>`;
    cont.appendChild(progDiv);

    const grupos = {};
    carroActual.forEach(item => { const c = item.categoria || 'Ajuste'; if (!grupos[c]) grupos[c] = []; grupos[c].push(item); });
    const categoriasOrdenadas = Object.keys(grupos).sort((a, b) => {
        const allA = grupos[a].every(i => i.cogido) ? 1 : 0, allB = grupos[b].every(i => i.cogido) ? 1 : 0;
        if (allA !== allB) return allA - allB;
        const idxA = ordenCategoriasPasillos.indexOf(a), idxB = ordenCategoriasPasillos.indexOf(b);
        return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    });
    categoriasOrdenadas.forEach(cat => {
        const itemsGrupo = grupos[cat].slice().sort((a, b) => (a.cogido ? 1 : 0) - (b.cogido ? 1 : 0));
        const grupoCompletado = itemsGrupo.every(i => i.cogido), bloque = document.createElement('div');
        bloque.className = `carro-cat-grupo ${grupoCompletado ? 'grupo-completado' : ''}`;
        const itemsHtml = itemsGrupo.map(item => `<div class="item-carro ${item.cogido ? 'completado' : ''}"><button class="btn-check-carro ${item.cogido ? 'activo' : ''}" onclick="toggleCogido(${item.id})">${item.cogido ? '☑' : '☐'}</button><div style="flex:1; min-width:0;"><strong style="word-break:break-word;">${escaparHtml(obtenerNombreProducto(item))}</strong><br><div class="qty-stepper-carro"><button type="button" class="btn-qty-mini" onclick="cambiarUnidadesCarro(${item.id}, -1)">−</button><span style="font-size:12px; font-weight:bold; min-width:20px; text-align:center;">${item.unidades}</span><button type="button" class="btn-qty-mini" onclick="cambiarUnidadesCarro(${item.id}, 1)">+</button><span style="font-size:11px; margin-left:4px;">×</span><input type="number" step="0.01" value="${(parseFloat(item.precioUnitario) || 0).toFixed(2)}" onchange="editarPrecioDirectoCarro(${item.id}, this.value)" style="width:58px; padding:2px 4px; font-size:12px; font-weight:bold; border-radius:4px; border:1px solid #bbb; background:#fff; color:#222;">€</div></div><div style="display:flex; align-items:center; gap:5px; flex-shrink:0;"><strong>${item.total.toFixed(2)}€</strong><button class="btn-mini" style="background:var(--rojo); color:white; padding:5px 8px;" onclick="eliminarDelCarro(${item.id})">✕</button></div></div>`).join('');
        bloque.innerHTML = `<div class="carro-cat-titulo"><span>${grupoCompletado ? '✅' : '🏷️'} ${escaparHtml(obtenerNombreCategoria(cat))}</span><span>${itemsGrupo.filter(i => i.cogido).length}/${itemsGrupo.length}</span></div>${itemsHtml}`;
        cont.appendChild(bloque);
    });
}

function compartirListaActivaWhatsApp() {
    if (carroActual.length === 0) return;
    const superAct = obtenerSupermercadoActivo();
    let txt = `🛒 *SuperMart · ${superAct}*\n------------------\n`;
    const grupos = {};
    carroActual.forEach(item => { const c = item.categoria || 'Ajuste'; if (!grupos[c]) grupos[c] = []; grupos[c].push(item); });
    Object.keys(grupos).sort((a, b) => { const idxA = ordenCategoriasPasillos.indexOf(a), idxB = ordenCategoriasPasillos.indexOf(b); return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB); }).forEach(cat => {
        txt += `\n📌 *${obtenerNombreCategoria(cat)}:*\n`;
        grupos[cat].forEach(item => { txt += `${item.cogido ? '✅' : '☐'} ${item.unidades}x ${obtenerNombreProducto(item)} (${item.total.toFixed(2)}€)\n`; });
    });
    txt += `\n------------------\n*TOTAL: ${calcularTotal().toFixed(2)}€*`;
    window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(txt), '_blank');
}

function compartirTicketHistorialWhatsApp(originalIndex) {
    const compra = historialCompras[originalIndex];
    if (!compra) return;
    const sup = compra.supermercado || obtenerSupermercadoActivo();
    let txt = `🧾 *Ticket SuperMart · ${sup}*\n📅 ${compra.fecha || ''} ${compra.hora || ''}\n------------------\n`;
    if (Array.isArray(compra.productos) && compra.productos.length > 0) {
        const grupos = {};
        compra.productos.forEach(item => { const c = item.categoria || 'Ajuste'; if (!grupos[c]) grupos[c] = []; grupos[c].push(item); });
        Object.keys(grupos).sort((a, b) => { const idxA = ordenCategoriasPasillos.indexOf(a), idxB = ordenCategoriasPasillos.indexOf(b); return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB); }).forEach(cat => {
            txt += `\n📌 *${obtenerNombreCategoria(cat)}:*\n`;
            grupos[cat].forEach(item => {
                const sub = parseFloat(item.total) || ((parseFloat(item.precioUnitario) || 0) * (parseInt(item.unidades) || 1));
                txt += `• ${item.unidades || 1}x ${obtenerNombreProducto(item)} (${sub.toFixed(2)}€)\n`;
            });
        });
    }
    txt += `\n------------------\n*TOTAL: ${(parseFloat(compra.total) || 0).toFixed(2)}€*`;
    window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(txt), '_blank');
}

function importarHistorialAFrecuentes(originalIndex) {
    const compra = historialCompras[originalIndex];
    if (!compra || !Array.isArray(compra.productos) || compra.productos.length === 0) return;
    const superObjetivo = resolverSupermercadoActivo(compra.supermercado || obtenerSupermercadoActivo());
    let nuevos = 0;

    compra.productos.forEach(item => {
        if (!item || !item.nombre || item.categoria === 'Ajuste') return;
        const cat = (item.categoria && CATEGORIAS_MAESTRA.some(c => c.key === item.categoria))
            ? item.categoria
            : detectarCategoriaInteligente(item.nombre);
        const nom = item.nombre.trim();
        const udsIt = parseInt(item.unidades) || 1;
        const precioU = parseFloat(item.precioUnitario) || (udsIt > 0 ? (parseFloat(item.total) || 0) / udsIt : 0);

        if (!habituales[cat]) habituales[cat] = [];
        const yaExiste = existeProductoEnFrecuentesCategoria(cat, nom, superObjetivo);
        if (!yaExiste) {
            habituales[cat].push({
                nombre: nom,
                precio: Number(precioU.toFixed(2)),
                super: superObjetivo,
                enCasa: false
            });
            nuevos++;
        }
    });

    if (nuevos > 0) {
        guardarDatosDB('habituales_v130', habituales);
        if (categoriaActiva) renderFrecuentes();
        actualizar();
        const msg = (t.hist_import_added || '📌 {count} nuevos importados a Frecuentes ({super})')
            .replace('{count}', nuevos)
            .replace('{super}', superObjetivo);
        mostrarToast(msg, 'exito');
    } else {
        mostrarToast(t.hist_import_all_exist || 'ℹ️ Todos los productos de este ticket ya están en Frecuentes.', 'info');
    }
    if (navigator.vibrate) navigator.vibrate(35);
}

function confirmarGuardadoCompra() {
    if (carroActual.length === 0) { cerrarModal('modal-pagar'); return; }
    const superNombre = document.getElementById('input-supermercado').value.trim() || obtenerSupermercadoActivo();
    const superFinal = resolverSupermercadoActivo(superNombre);
    const total = calcularTotal(), ahora = new Date();
    const fecha = ahora.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' }), hora = ahora.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    historialCompras.unshift({ id: Date.now(), fecha, hora, supermercado: superFinal, total, productos: [...carroActual] });
    if (historialCompras.length > 50) historialCompras.pop();
    guardarDatosDB('compras_detalladas_v150', historialCompras);
    obtenerCoordenadasGPS(1500).then(coords => { if (coords) guardarCoordenadaSupermercado(superFinal, coords); });
    carroActual = [];
    guardarCarroEnMapaActivo();
    cerrarModal('modal-pagar'); actualizar();
    mostrarToast(`${t.saved_history_toast || '¡Compra guardada en historial!'} (${superFinal})`, 'exito');
}

function renderHistorialDetallado() {
    const cont = document.getElementById('lista-historial-detallado'), tituloEl = document.getElementById('titulo-modal-historial'), superAct = obtenerSupermercadoActivo();
    if (tituloEl) tituloEl.innerText = `${t.hist_title || '📜 Historial de Compras'} · ${superAct}`;
    cont.innerHTML = '';
    const filtradas = obtenerHistorialFiltradoPorSuper();
    if (filtradas.length === 0) { cont.innerHTML = `<p style="text-align:center;">${t.no_saved_history || 'No hay compras guardadas en el historial.'} (${escaparHtml(superAct)})</p>`; return; }
    filtradas.forEach(({ c, originalIndex }) => {
        const card = document.createElement('div'); card.className = 'tarjeta-compra-guardada';
        let prodsHtml = (c.productos || []).map(p => `<div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>${p.unidades}x ${escaparHtml(obtenerNombreProducto(p))}</span><span>${(parseFloat(p.total) || 0).toFixed(2)}€</span></div>`).join('');
        card.innerHTML = `<div class="tarjeta-compra-header" onclick="toggleDetalleCompra(${originalIndex})"><span>🏪 ${escaparHtml(c.supermercado || 'Super')} <small style="font-weight:normal;">(${escaparHtml(c.fecha || '')})</small></span><span style="color:var(--azul);">${(parseFloat(c.total) || 0).toFixed(2)}€ ▼</span></div><div class="tarjeta-compra-detalle" id="det-${originalIndex}" style="display:none;">${prodsHtml}<div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;"><button class="btn-mini" style="background:var(--azul); color:white; width:100%; padding:8px;" onclick="importarHistorialAFrecuentes(${originalIndex})">📌 ${t.btn_import_hist_freq || 'Importar a Frecuentes'}</button><button class="btn-mini" style="background:#25D366; color:white; width:100%; padding:8px;" onclick="compartirTicketHistorialWhatsApp(${originalIndex})"><i class="fab fa-whatsapp"></i> ${t.btn_share_whatsapp_short || 'Compartir WhatsApp'}</button><button class="btn-mini" style="background:var(--verde); color:white; width:100%; padding:8px;" onclick="repetirCompra(${originalIndex})">🔁 ${t.btn_reorder || 'Volver a comprar'}</button></div></div>`;
        cont.appendChild(card);
    });
}

function toggleDetalleCompra(idx) { const el = document.getElementById('det-' + idx); if(el) el.style.display = el.style.display === 'none' ? 'block' : 'none'; }
function repetirCompra(idx) {
    const compra = historialCompras[idx];
    if(!compra || !compra.productos) return;
    if (compra.supermercado) {
        guardarCarroEnMapaActivo();
        persistirSuperFiltro(compra.supermercado);
        renderBarraSupermercados();
        cargarCarroDeSuperActivo();
    }
    compra.productos.forEach(p => { carroActual.push({ ...p, id: Date.now() + Math.random(), cogido: false }); });
    actualizar(); cerrarModal('modal-historial'); mostrarToast(`✓ ${compra.supermercado || ''}`, 'exito');
}

function guardarLimite() {
    const nLim = parseFloat(document.getElementById('input-limite').value);
    if (!isNaN(nLim) && nLim > 0) { limitePresupuesto = nLim; guardarDatosDB('limite_v110', limitePresupuesto); actualizar(); cerrarModal('modal-ajustes'); }
}

function vaciarHistorial() { historialCompras = []; guardarDatosDB('compras_detalladas_v150', historialCompras); actualizar(); renderHistorialDetallado(); }
function generarNuevaClaveCompartir() {
    const nueva = 'usr_' + Math.random().toString(36).substr(2, 9);
    persistirUserIdActual(nueva);
    document.getElementById('clave-uid-display').value = window.userIdActual;
    if (window.restaurarNube) window.restaurarNube();
    mostrarToast('🔄 ' + nueva, 'info');
}
function copiarClaveUID() {
    const inp = document.getElementById('clave-uid-display');
    const clave = (inp && inp.value) ? inp.value.trim() : (window.userIdActual || '');
    if (!clave) return;
    if (inp) inp.select();
    navigator.clipboard?.writeText(clave).catch(() => {});
    const msg = `🔗 *SuperMart*\nClave para vincular tu móvil:\n\n${clave}`;
    mostrarToast('✓ Clave copiada', 'exito');
    window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(msg), '_blank');
}
function abrirModalVincular() { cerrarModal('modal-ajustes'); document.getElementById('input-clave-vincular').value = ''; abrirModal('modal-vincular'); }
function ejecutarVinculacion() {
    const k = document.getElementById('input-clave-vincular').value.trim();
    if(k.length >= 5) {
        persistirUserIdActual(k);
        window.esperandoPrimeraDescarga = true;
        try { localStorage.setItem('supermart_vinculando', 'true'); } catch (e) {}
        guardarSoloLocalDB('supermart_vinculando', true);
        if (window.restaurarNube) window.restaurarNube();
        cerrarModal('modal-vincular');
        mostrarToast('✓ Sincronizando...', 'exito');
        setTimeout(() => location.reload(), 1100);
    }
}
function desvincularDispositivo() {
    const nueva = 'usr_' + Math.random().toString(36).substr(2, 9);
    persistirUserIdActual(nueva);
    try { localStorage.removeItem('supermart_vinculando'); } catch (e) {}
    guardarSoloLocalDB('supermart_vinculando', false);
    document.getElementById('clave-uid-display').value = window.userIdActual;
    if (window.restaurarNube) window.restaurarNube();
    mostrarToast('🔓 ' + nueva, 'info');
}

function calcInput(val) {
    const d = document.getElementById('calc-display');
    if (val === 'C') { calcExpr = ''; d.innerText = '0'; }
    else if (val === '=') { try { const limpio = calcExpr.replace(/[^0-9+\-*/.]/g, ''); calcExpr = Function('"use strict";return (' + (limpio || '0') + ')')().toString(); d.innerText = calcExpr; } catch { d.innerText = 'Error'; calcExpr = ''; } }
    else { calcExpr += val; d.innerText = calcExpr; }
}
function usarResultadoCalc() {
    const val = parseFloat(document.getElementById('calc-display').innerText);
    if (!isNaN(val) && val > 0) { sumar('Ajuste', val, 'Ajuste'); cerrarModal('modal-calc'); }
}
function calcularPrecioKilo() {
    const p = parseFloat(document.getElementById('of-precio').value), g = parseFloat(document.getElementById('of-gramos').value);
    if (p > 0 && g > 0) document.getElementById('calc-display').innerText = ((p / g) * 1000).toFixed(2) + ' €/Kg';
}

let itemsTicketAcumulados = [];

function abrirModalEscaner() {
    itemsTicketAcumulados = [];
    document.getElementById('lista-items-detectados').innerHTML = '';
    document.getElementById('total-detectados').innerText = '0';
    document.getElementById('contenedor-resultados-ticket').style.display = 'none';
    document.getElementById('vista-previa-contenedor').style.display = 'none';
    document.getElementById('loader-escaner').style.display = 'none';
    document.getElementById('btn-guardar-ticket').disabled = true;
    document.getElementById('input-foto-ticket').value = '';
    document.getElementById('input-camara-directa').value = '';
    poblarSelectSupermercados('select-super-escaner', obtenerSupermercadoActivo());
    abrirModal('modal-escaner');
}

function cerrarModalEscaner() { detenerCamaraEnVivo(); cerrarModal('modal-escaner'); }

function abrirCamaraTicket() {
    abrirGaleriaTicket();
}

function abrirGaleriaTicket() {
    const inp = document.getElementById('input-foto-ticket');
    if (inp) { inp.value = ''; inp.click(); }
}

function detenerCamaraEnVivo() {
    if (streamCamaraVivo) { streamCamaraVivo.getTracks().forEach(track => track.stop()); streamCamaraVivo = null; }
    const visor = document.getElementById('visor-camara-vivo'), zona = document.getElementById('zona-captura-ticket');
    if (visor) visor.style.display = 'none';
    if (zona) zona.style.display = 'block';
}

function capturarFrameCamaraVivo() {
    return;
}

function preprocesarImagenTicket(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                let w = img.width, h = img.height;
                if (w > 2200) { h = Math.round((h * 2200) / w); w = 2200; }
                canvas.width = w; canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.filter = 'grayscale(100%) contrast(175%) brightness(108%)';
                ctx.drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/jpeg', 0.92));
            };
            img.onerror = () => resolve(file);
            img.src = e.target.result;
        };
        reader.onerror = () => resolve(file);
        reader.readAsDataURL(file);
    });
}

function detectarCategoriaInteligente(nombre) {
    const norm = (nombre || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    for (let cat in diccionarioSmartCategorias) {
        if (diccionarioSmartCategorias[cat].some(kw => new RegExp(`(^|[^a-z0-9])${kw.normalize("NFD").replace(/[\u0300-\u036f]/g, "")}([^a-z0-9]|$)`, 'i').test(norm))) return cat;
    }
    return 'Papel/Varios';
}

function procesarFotoTicket(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('img-vista-previa').src = e.target.result;
        document.getElementById('vista-previa-contenedor').style.display = 'block';
    };
    reader.readAsDataURL(file);
    ejecutarOcrDesdeFuente(file);
}

async function ejecutarOcrDesdeFuente(fileOrBlob) {
    document.getElementById('loader-escaner').style.display = 'block';
    const progressEl = document.getElementById('texto-progreso-ocr');
    progressEl.innerText = t.ocr_analyzing || "Analizando...";
    try {
        const ocrLang = mapaOcrLang[langKey] || 'spa';
        const imgOptimizada = await preprocesarImagenTicket(fileOrBlob);
        const { data: { text } } = await Tesseract.recognize(imgOptimizada, ocrLang, {
            logger: m => { if(m.status === 'recognizing text') progressEl.innerText = `${t.ocr_analyzing || 'Analizando...'} ${Math.round(m.progress * 100)}%`; }
        });
        document.getElementById('loader-escaner').style.display = 'none';
        const nuevos = parsearLineasTicket(text);
        if (nuevos.length === 0) { mostrarToast(t.ocr_no_prices || "No se reconocieron precios claros en esta foto.", "info"); }
        else {
            nuevos.forEach(item => {
                if (!itemsTicketAcumulados.some(e => e.nombre.toLowerCase() === item.nombre.toLowerCase() && Math.abs(e.precio - item.precio) < 0.05)) itemsTicketAcumulados.push(item);
            });
            document.getElementById('contenedor-resultados-ticket').style.display = 'block';
            renderizarListaTicket();
        }
    } catch (err) {
        document.getElementById('loader-escaner').style.display = 'none';
        mostrarToast(t.ocr_read_error || "Error al leer imagen", "info");
    }
}

function limpiarNombreTicketOCR(str) {
    return (str || '')
        .replace(/^(?:\d+\s*[-xX\*]?\s*)+/, '')
        .replace(/[|•·\[\]\{\}_~<>]+/g, ' ')
        .replace(/^\W+/, '')
        .replace(/\W+$/, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function parsearLineasTicket(texto) {
    const lineas = texto.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    const items = [];
    const descartables = ['total', 'subtotal', 'iva', 'base', 'cuota', 'tarjeta', 'efectivo', 'cambio', 'entrega', 'importe', 'descuento', 'dto', 'ahorro', 'factura', 'ticket', 'cliente', 'tel:', 'cif', 'nif', 'fecha', 'hora', 'atendido', 'caja', 'operacion', 'c.i.f', 'código', 'codigo', 'unidad', 'precio', 'mercadona', 'lidl', 'carrefour', 'descripcion', 'descripción', 'p.unit', 'p. unit', 'gracias', 'copia', 'simplificada'];

    for (let i = 0; i < lineas.length; i++) {
        const linea = lineas[i];
        const low = linea.toLowerCase();
        if (descartables.some(d => low.includes(d))) continue;

        const matchPeso = linea.match(/(\d+[.,]\d{2,3})\s*(?:kg|g)\b.*?(\d+[.,]\d{2})\s*(?:€\/kg|\/kg).*?(\d+[.,]\d{2})\s*€?$/i);
        if (matchPeso && items.length > 0) {
            const precioTotalPeso = parseFloat(matchPeso[3].replace(',', '.'));
            if (!isNaN(precioTotalPeso) && precioTotalPeso > 0 && precioTotalPeso < 500) {
                items[items.length - 1].precio = precioTotalPeso;
                items[items.length - 1].nombre = `${items[items.length - 1].nombre} (${matchPeso[1]}kg)`.slice(0, 42);
            }
            continue;
        }

        const preciosEnLinea = [...linea.matchAll(/(\d+[.,]\d{2})(?:\s*€)?/g)];
        if (preciosEnLinea.length === 0) continue;

        const ultimoMatch = preciosEnLinea[preciosEnLinea.length - 1];
        const precioRaw = ultimoMatch[1].replace(',', '.');
        const precio = parseFloat(precioRaw);
        if (isNaN(precio) || precio <= 0 || precio > 500) continue;

        let precioUnitario = precio;
        const matchCantInicio = linea.match(/^(\d{1,2})\s+(.+)/);
        if (preciosEnLinea.length >= 2) {
            const penultimo = parseFloat(preciosEnLinea[preciosEnLinea.length - 2][1].replace(',', '.'));
            if (penultimo > 0 && penultimo <= precio && matchCantInicio && parseInt(matchCantInicio[1]) >= 2) {
                precioUnitario = penultimo;
            }
        }

        const indicePrimerPrecio = preciosEnLinea[0].index;
        let textoAntes = linea.substring(0, indicePrimerPrecio).trim();
        let nombre = limpiarNombreTicketOCR(textoAntes);

        if (nombre.length < 3 || !/[a-zA-Z]{2,}/.test(nombre)) continue;
        nombre = nombre.charAt(0).toUpperCase() + nombre.slice(1).toLowerCase();

        items.push({
            nombre,
            precio: Number(precioUnitario.toFixed(2)),
            cat: detectarCategoriaInteligente(nombre)
        });
    }
    return items;
}

function renderizarListaTicket() {
    const cont = document.getElementById('lista-items-detectados'); cont.innerHTML = '';
    itemsTicketAcumulados.forEach((item, index) => {
        const div = document.createElement('div');
        div.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:6px 4px; border-bottom:1px solid rgba(0,0,0,0.06);";
        div.innerHTML = `<div style="flex:1; padding-right:6px;"><strong>${escaparHtml(item.nombre)}</strong><br><select onchange="itemsTicketAcumulados[${index}].cat=this.value" style="font-size:10px; padding:1px 3px; border-radius:4px; border:1px solid #bbb; margin-top:2px;">${CATEGORIAS_MAESTRA.map(c => `<option value="${c.key}" ${c.key === item.cat ? 'selected' : ''}>${escaparHtml(obtenerNombreCategoria(c.key))}</option>`).join('')}</select></div><div style="display:flex; align-items:center; gap:6px;"><span style="font-weight:bold; color:var(--azul);">${item.precio.toFixed(2)}€</span><button onclick="itemsTicketAcumulados.splice(${index}, 1); renderizarListaTicket();" style="background:none; border:none; color:var(--rojo); cursor:pointer; font-weight:bold;">✕</button></div>`;
        cont.appendChild(div);
    });
    document.getElementById('total-detectados').innerText = itemsTicketAcumulados.length;
    document.getElementById('btn-guardar-ticket').disabled = itemsTicketAcumulados.length === 0;
}

function solicitarConfirmacionImportarTicket() {
    if (itemsTicketAcumulados.length === 0) return;
    const superElegido = document.getElementById('select-super-escaner').value || obtenerSupermercadoActivo();
    abrirRecordatorioSupermercado({
        tipo: 'importar_ticket',
        cantidad: itemsTicketAcumulados.length,
        superInicial: superElegido
    });
}

function ejecutarConfirmarImportacionTicket(superElegido) {
    let agregados = 0, actualizados = 0;
    itemsTicketAcumulados.forEach(item => {
        if (!habituales[item.cat]) habituales[item.cat] = [];
        const existe = habituales[item.cat].find(h => normalizarClaveProducto(h.nombre) === normalizarClaveProducto(item.nombre) && normalizarClaveProducto(h.super || '') === normalizarClaveProducto(superElegido));
        if (existe) { existe.precio = item.precio; actualizados++; }
        else { habituales[item.cat].push({ nombre: item.nombre, precio: item.precio, super: superElegido, enCasa: false }); agregados++; }
    });
    guardarDatosDB('habituales_v130', habituales); actualizar(); cerrarModalEscaner();
    mostrarToast(`✓ ${superElegido}: +${agregados} · 🔄 ${actualizados}`, 'exito');
}

async function inicializarApp() {
    await iniciarIndexedDB();
    let savedLang = await migrarLegacySiExiste('supermart_lang');
    if (savedLang && i18n[savedLang]) { langKey = savedLang; t = i18n[langKey]; }
    renderGridCategorias(); aplicarTraducciones(); ocultarEnlacesExternosEnAppInstalada();

    const savedModoNoche = await migrarLegacySiExiste('modo_noche');
    if (savedModoNoche === true || savedModoNoche === 'true') document.body.classList.add('noche');

    const savedFSize = await migrarLegacySiExiste('supermart_fsize');
    if (savedFSize) {
        fSize = parseInt(savedFSize) || 14;
        document.documentElement.style.setProperty('--fuente-btn', fSize + 'px');
        const btnAa = document.getElementById('btn-tamano-letra');
        if (btnAa) btnAa.innerText = fSize === 14 ? 'Aa' : (fSize === 17 ? 'Aa+' : 'Aa++');
    }

    const savedSupers = await migrarLegacySiExiste('supermercados_v330', true);
    if (Array.isArray(savedSupers) && savedSupers.length > 0) misSupermercados = savedSupers.slice(0, MAX_SUPERMERCADOS);

    const savedFiltro = await migrarLegacySiExiste('supermart_super_filtro');
    if (typeof savedFiltro === 'string' && savedFiltro.trim() !== '' && savedFiltro !== 'ALL') {
        supermercadoFiltro = resolverSupermercadoActivo(savedFiltro.trim());
    } else {
        supermercadoFiltro = resolverSupermercadoActivo(supermercadoFiltro);
    }
    try { localStorage.setItem('supermart_super_filtro', supermercadoFiltro); } catch (e) {}

    const savedTarjetas = await migrarLegacySiExiste('tarjetas_supers_v330', true);
    if (savedTarjetas && typeof savedTarjetas === 'object') tarjetasSupermercados = savedTarjetas;

    const savedUbi = await migrarLegacySiExiste('ubicaciones_supers_v340', true);
    if (savedUbi && typeof savedUbi === 'object') ubicacionesSupermercados = savedUbi;

    const savedHab = await migrarLegacySiExiste('habituales_v130', true);
    habituales = deduplicarHabitualesGlobal((savedHab && typeof savedHab === 'object') ? savedHab : frecuentesBase);
    guardarSoloLocalDB('habituales_v130', habituales);

    const savedLim = await migrarLegacySiExiste('limite_v110');
    if (savedLim) limitePresupuesto = parseFloat(savedLim) || 150;

    const savedCarrosPorSuper = await migrarLegacySiExiste('carros_por_super_v360', true);
    const savedCarroLegacy = await migrarLegacySiExiste('carro_temp', true);
    if (savedCarrosPorSuper && typeof savedCarrosPorSuper === 'object') {
        carrosPorSuper = sanitizarMapaCarros(savedCarrosPorSuper);
    } else if (Array.isArray(savedCarroLegacy) && savedCarroLegacy.length > 0) {
        carrosPorSuper = {};
        carrosPorSuper[obtenerSupermercadoActivo()] = deduplicarCarroActual(savedCarroLegacy);
        guardarSoloLocalDB('carros_por_super_v360', carrosPorSuper);
    }
    cargarCarroDeSuperActivo();

    const savedHist = await migrarLegacySiExiste('compras_detalladas_v150', true);
    if (Array.isArray(savedHist)) historialCompras = savedHist;

    const savedPasillos = await migrarLegacySiExiste('modo_pasillos_v270');
    if (savedPasillos === true || savedPasillos === 'true') modoPasillos = true;

    const savedUid = await migrarLegacySiExiste('supermart_user_id');
    if (savedUid && typeof savedUid === 'string' && savedUid.trim().length >= 5) {
        persistirUserIdActual(savedUid.trim());
    } else if (!window.userIdActual) {
        persistirUserIdActual('usr_' + Math.random().toString(36).substr(2, 9));
    }

    const savedVinc = await migrarLegacySiExiste('supermart_vinculando');
    if (savedVinc === true || savedVinc === 'true') window.esperandoPrimeraDescarga = true;

    renderBarraSupermercados(); aplicarModoVista(); actualizar(true);

    const tutVisto = await migrarLegacySiExiste('tutorial_visto_v120');
    const novVisto = await migrarLegacySiExiste('novedades_visto_' + VERSION_ACTUAL);
    if (!tutVisto) abrirModal('modal-tutorial');
    else if (!novVisto) abrirModal('modal-novedades');

    if (window.restaurarNube) window.restaurarNube();
}

window.onload = function() {
    inicializarApp();
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }
};
