export default {
  computedCategories: [{ cids: [], products: []}],
  user: {
    selectSite: {},
    nickname: '',
    avatar: '',
    phone: ''
  },
  carts: [],
  tabBarShow: true,
  sites: [],
  selectedCity: '',
  selectedSite: '',
  selectedX: 0,
  selectedY: 0,
  cartPos: {},
  favors: [],
  orders: [],
  coupons: [],
  availableCoupons: [
    {
      id: 1,
      name: '新人专享券',
      discount: 10,
      minAmount: 50,
      type: 'fixed',
      description: '满50减10',
      validDays: 30,
      category: 'all'
    },
    {
      id: 2,
      name: '满减优惠券',
      discount: 20,
      minAmount: 100,
      type: 'fixed',
      description: '满100减20',
      validDays: 15,
      category: 'all'
    },
    {
      id: 3,
      name: '生鲜折扣券',
      discount: 0.9,
      minAmount: 30,
      type: 'percent',
      description: '9折优惠',
      validDays: 7,
      category: 'fresh'
    },
    {
      id: 4,
      name: '饮料专享券',
      discount: 5,
      minAmount: 30,
      type: 'fixed',
      description: '满30减5',
      validDays: 10,
      category: 'drink'
    },
    {
      id: 5,
      name: '会员特惠券',
      discount: 15,
      minAmount: 80,
      type: 'fixed',
      description: '满80减15',
      validDays: 20,
      category: 'all'
    }
  ],
  selectedCoupon: null
}
