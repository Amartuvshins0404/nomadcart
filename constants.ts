
import { Product, Order, OrderStatus, Category, Customer, LayoutConfig } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    sku: 'CSH-001-BLK',
    name: 'Говь Ноолууран Хоолойтой Цамц',
    category: 'Эрэгтэй хувцас', 
    price: 285000,
    image: 'https://picsum.photos/400/500?random=1',
    gallery: [
        'https://picsum.photos/400/500?random=101',
        'https://picsum.photos/400/500?random=102',
        'https://picsum.photos/400/500?random=103'
    ],
    rating: 4.8,
    reviews: 124,
    isTrending: true,
    isFeatured: false,
    description: `
      <h3>Дээд Зэрэглэлийн Монгол Ноолуур</h3>
      <p>100% органик Монгол ноолуурын зөөлөн мэдрэмжийг мэдрээрэй. Энэхүү хоолойтой цамц нь хөнгөн мөртлөө дулаахан бөгөөд Улаанбаатарын өвөл болон загварлаг үдэшлэгт төгс тохирно.</p>
      <ul>
        <li><strong>Тогтвортой үйлдвэрлэл:</strong> Малчдаас шууд бэлтгэсэн.</li>
        <li><strong>Агаар нэвтрүүлэх чанар:</strong> Хөлөргөхгүйгээр дулаахан байлгана.</li>
        <li><strong>Бүх нийтийн загвар:</strong> Жинс болон брюк өмдтэй төгс зохицно.</li>
      </ul>
      <p>Арчилгаа: Хими цэвэрлэгээ эсвэл хүйтэн усанд гараар угаана.</p>
    `,
    specs: { Материал: '100% Ноолуур', Үйлдвэрлэл: 'Монгол', Арчилгаа: 'Хими цэвэрлэгээ', Хэмжээ: 'L', Брэнд: 'Gobi' },
    stock: 45,
    status: 'ACTIVE'
  },
  {
    id: '2',
    sku: 'XIA-AIR-4',
    name: 'Xiaomi Ухаалаг Агаар Цэвэршүүлэгч 4',
    category: 'Ухаалаг гэр', 
    price: 450000,
    originalPrice: 520000,
    image: 'https://picsum.photos/400/500?random=2',
    gallery: [
        'https://picsum.photos/400/500?random=201',
        'https://picsum.photos/400/500?random=202'
    ],
    rating: 4.9,
    reviews: 850,
    isTrending: true,
    isFeatured: true,
    description: `
      <h3>Цэвэр Агаар - Эрүүл Амьдрал</h3>
      <p>Улаанбаатар хотын нөхцөлд зайлшгүй хэрэгцээт бүтээгдэхүүн. Xiaomi Smart Air Purifier 4 нь утаа, тоос, нянг 99.97% шүүж цэвэрлэнэ.</p>
      <h3>Гол Онцлогууд</h3>
      <ul>
        <li><strong>Өндөр Үр Дүнтэй Шүүлтүүр:</strong> Жинхэнэ HEPA шүүлтүүр.</li>
        <li><strong>OLED Дэлгэц:</strong> Агаарын чанарыг бодит цагаар харуулна.</li>
        <li><strong>Ухаалаг Удирдлага:</strong> Mi Home апп, Google Assistant, Alexa-тай холбогдоно.</li>
      </ul>
    `,
    specs: { Талбай: '48м²', Дуу: '32dB', Апп: 'Mi Home', Брэнд: 'Xiaomi' },
    stock: 12,
    status: 'ACTIVE'
  },
  {
    id: '3',
    sku: 'NOM-BOOT-03',
    name: 'Nomad Арьсан Гутал',
    category: 'Гутал', 
    price: 180000,
    image: 'https://picsum.photos/400/500?random=3',
    gallery: [
        'https://picsum.photos/400/500?random=301',
        'https://picsum.photos/400/500?random=302'
    ],
    rating: 4.5,
    reviews: 45,
    description: `
      <h3>Уламжлал ба Орчин үе</h3>
      <p>Уламжлалт чанарыг орчин үеийн загвартай хослуулсан гар хийцийн арьсан гутал.</p>
      <ul>
        <li><strong>Жинхэнэ Үхрийн Арьс:</strong> Эдэлгээ удаан, чанартай.</li>
        <li><strong>Резин Ул:</strong> Хальтиргаанаас хамгаална.</li>
        <li><strong>Дулаалгатай Дотор:</strong> -20°C хүртэл дулаахан байлгана.</li>
      </ul>
    `,
    specs: { Материал: 'Үхрийн Арьс', Ул: 'Резин', Загвар: 'Орчин үеийн', Хэмжээ: '42' },
    stock: 8,
    status: 'ACTIVE'
  },
  {
    id: '4',
    sku: 'ACC-IP15-PM',
    name: 'iPhone 15 Pro Max Кейс',
    category: 'Аксессуар',
    price: 45000,
    image: 'https://picsum.photos/400/400?random=4',
    rating: 4.2,
    reviews: 20,
    description: '<p>Маш нимгэн силикон кэйс, <strong>MagSafe дэмжинэ</strong>. Зөөлөн гадаргуутай, дотор талдаа microfiber бүрээстэй тул утсыг зурагдахаас хамгаална.</p>',
    specs: { Загвар: 'iPhone 15 Pro Max', Материал: 'Силикон', MagSafe: 'Тийм' },
    stock: 120,
    status: 'ACTIVE'
  },
  {
    id: '5',
    sku: 'VIT-D3-K2',
    name: 'Vitamin D3 + K2 Комплекс',
    category: 'Эрүүл мэнд',
    price: 35000,
    image: 'https://picsum.photos/400/400?random=5',
    rating: 4.9,
    reviews: 310,
    isNew: true,
    description: `
      <h3>Дархлаагаа Дэмжээрэй</h3>
      <p>Нарны гэрэл багатай өвлийн саруудад яс болон дархлааны системд нэн шаардлагатай витамин.</p>
      <ul>
        <li><strong>Өндөр Тун:</strong> 5000 IU Vitamin D3.</li>
        <li><strong>Сайжруулсан Шингэц:</strong> Vitamin K2 (MK-7) агуулсан.</li>
      </ul>
    `,
    specs: { Тоо: '90 Капсул', Тун: 'Өдөрт 1', Үйлдвэрлэл: 'USA' },
    stock: 0,
    status: 'DRAFT'
  },
  {
    id: '6',
    sku: 'TEC-KB-MECH',
    name: 'Механик Гаминг Гар',
    category: 'Цахилгаан бараа',
    price: 120000,
    image: 'https://picsum.photos/500/300?random=6',
    rating: 4.6,
    reviews: 89,
    isFeatured: true,
    description: '<p>RGB гэрэлтүүлэгтэй, цэнхэр свитчтэй механик гар. <strong>Хурдан хариу үйлдэл</strong> болон тоглоход тохиромжтой.</p>',
    specs: { Свитч: 'Цэнхэр', Байршил: 'US', Холболт: 'USB-C', Брэнд: 'TechGear' },
    stock: 5,
    status: 'ACTIVE'
  }
];

export const MOCK_ORDERS: Order[] = [
  { id: 'ORD-7782', customerName: 'Бат-Эрдэнэ', total: 450000, status: OrderStatus.PENDING, date: '10 минутын өмнө', items: 1 },
  { id: 'ORD-7781', customerName: 'Сарнай Б.', total: 285000, status: OrderStatus.CONFIRMED, date: '1 цагийн өмнө', items: 2 },
  { id: 'ORD-7780', customerName: 'Болдоо', total: 35000, status: OrderStatus.SHIPPED, date: 'Өчигдөр', items: 1 },
  { id: 'ORD-7779', customerName: 'Цэцэг', total: 180000, status: OrderStatus.DELIVERED, date: 'Өчигдөр', items: 1 },
];

export const INITIAL_CATEGORIES: Category[] = [
  // Top Level
  { 
    id: 'cat_fashion', 
    name: 'Хувцас', 
    attributes: [
      { name: 'Брэнд', type: 'TEXT' },
      { name: 'Улирал', type: 'SELECT', options: ['Хавар', 'Зун', 'Намар', 'Өвөл', 'Бүх улирал'] }
    ], 
    count: 24 
  },
  { 
    id: 'cat_electronics', 
    name: 'Цахилгаан бараа', 
    attributes: [
      { name: 'Брэнд', type: 'SELECT', options: ['Samsung', 'Apple', 'Xiaomi', 'Sony', 'Бусад'] },
      { name: 'Баталгаа', type: 'SELECT', options: ['Байхгүй', '6 Сар', '1 Жил', '2 Жил'] }
    ], 
    count: 12 
  },
  { 
    id: 'cat_wellness', 
    name: 'Эрүүл мэнд', 
    attributes: [
      { name: 'Үйлдвэрлэл', type: 'TEXT' },
      { name: 'Хугацаа', type: 'TEXT' }
    ], 
    count: 8 
  },
  { 
    id: 'cat_accessories', 
    name: 'Аксессуар', 
    attributes: [
      { name: 'Материал', type: 'SELECT', options: ['Арьс', 'Хуванцар', 'Силикон', 'Метал'] }
    ], 
    count: 45 
  },
  
  // Children of Fashion
  { 
    id: 'cat_mens', 
    name: 'Эрэгтэй хувцас', 
    parentId: 'cat_fashion', 
    attributes: [
      { name: 'Хэмжээ', type: 'SELECT', options: ['S', 'M', 'L', 'XL', 'XXL'] },
      { name: 'Загвар', type: 'SELECT', options: ['Slim', 'Regular', 'Loose'] }
    ], 
    count: 10 
  },
  { 
    id: 'cat_footwear', 
    name: 'Гутал', 
    parentId: 'cat_fashion', 
    attributes: [
      { name: 'Хэмжээ', type: 'SELECT', options: ['38', '39', '40', '41', '42', '43', '44'] },
      { name: 'Улны материал', type: 'TEXT' }
    ], 
    count: 5 
  },
  
  // Children of Electronics
  { 
    id: 'cat_smarthome', 
    name: 'Ухаалаг гэр', 
    parentId: 'cat_electronics', 
    attributes: [
      { name: 'Апп дэмжлэг', type: 'SELECT', options: ['Mi Home', 'Google Home', 'Tuya', 'None'] },
      { name: 'Холболт', type: 'SELECT', options: ['WiFi', 'Bluetooth', 'Zigbee'] }
    ], 
    count: 4 
  },
];

export const MOCK_CUSTOMERS: Customer[] = [
  { id: 'cust_1', name: 'Бат-Эрдэнэ', email: 'bat@nomadcart.mn', phone: '8811-1234', totalOrders: 12, totalSpent: 1540000, status: 'Active', avatar: 'https://i.pravatar.cc/150?u=1' },
  { id: 'cust_2', name: 'Сарнай Б.', email: 'sarnai@gmail.com', phone: '9900-5678', totalOrders: 5, totalSpent: 450000, status: 'Active', avatar: 'https://i.pravatar.cc/150?u=2' },
  { id: 'cust_3', name: 'Болдоо', email: 'boldoo_gamer@yahoo.com', phone: '9911-9911', totalOrders: 1, totalSpent: 35000, status: 'Inactive', avatar: 'https://i.pravatar.cc/150?u=3' },
  { id: 'cust_4', name: 'Цэцэг', email: 'flower@outlook.com', phone: '8080-1010', totalOrders: 8, totalSpent: 890000, status: 'Active', avatar: 'https://i.pravatar.cc/150?u=4' },
  { id: 'cust_5', name: 'Гантулга', email: 'ganaa@company.mn', phone: '9191-2020', totalOrders: 2, totalSpent: 120000, status: 'Active', avatar: 'https://i.pravatar.cc/150?u=5' },
];

// Initial layout Array logic (Dynamic Grid)
export const INITIAL_LAYOUT: LayoutConfig = [
  { id: 'slot_title_1', type: 'TITLE', title: '🔥 Тренд болж буй', colSpan: 4, rowSpan: 1 },
  { id: 'slot_1', type: 'PRODUCT', productId: '2', colSpan: 2, rowSpan: 2 }, // Hero (Xiaomi)
  { id: 'slot_2', type: 'PRODUCT', productId: '4', colSpan: 1, rowSpan: 2 }, // Flash (Case)
  { id: 'slot_3', type: 'PRODUCT', productId: '1', colSpan: 1, rowSpan: 1 }, // Small (Cashmere)
  { id: 'slot_4', type: 'PRODUCT', productId: '3', colSpan: 1, rowSpan: 1 }, // Small (Boots)
  { id: 'slot_title_2', type: 'TITLE', title: 'Илүү ихийг үзэх', colSpan: 4, rowSpan: 1 },
  { id: 'slot_5', type: 'PRODUCT', productId: '5', colSpan: 1, rowSpan: 1 },
  { id: 'slot_6', type: 'PRODUCT', productId: '6', colSpan: 1, rowSpan: 1 },
];