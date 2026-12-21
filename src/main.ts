import './scss/styles.scss';

import { IBuyer, IOrderRequest, IProduct, ValidationErrors } from './types';

// Models
import { Products } from './components/models/Products';
import { Checkout } from './components/models/Checkout';
import { Buyer } from './components/models/Buyer';

// Views
import { Gallery } from './components/views/Gallery';
import { CardCatalog } from './components/views/Card/CardCatalog';
import { Modal } from './components/views/Modal';
import { Basket } from './components/views/Basket';
import { CardPreview } from './components/views/Card/CardPreview';
import { CardBasket } from './components/views/Card/CardBasket';
import { Header } from './components/views/Header';
import { FormOrder } from './components/views/Form/FormOrder';
import { FormContacts } from './components/views/Form/FormContacts';
import { SuccessOrder } from './components/views/SuccessOrder';

// EventEmitter
import { EventEmitter } from './components/base/Events';

// API
import { Api } from './components/base/Api';
import { Communication } from './components/API/Communication';

// Utils
import { API_URL, CDN_URL } from './utils/constants';
import { cloneTemplate, ensureElement, formatPrice } from './utils/utils';

const events = new EventEmitter()
const products = new Products(events)
const checkout = new Checkout(events)
const buyer = new Buyer(events)

// API
const api = new Api(API_URL)
const communication = new Communication(api)

// Основные View
const header = new Header(events, ensureElement<HTMLElement>('.header'))
const basket = new Basket(events, cloneTemplate<HTMLElement>('#basket'))
const gallery = new Gallery(ensureElement<HTMLElement>('.gallery'))
const orderForm = new FormOrder(events, cloneTemplate<HTMLElement>('#order'))
const contactsForm = new FormContacts(events, cloneTemplate<HTMLElement>('#contacts'))
const successOrder = new SuccessOrder(events, cloneTemplate<HTMLElement>('#success'))
const preview = new CardPreview(events, cloneTemplate<HTMLElement>('#card-preview'))

// Модальное окно
const modal = new Modal(events, ensureElement<HTMLElement>('.modal'))
events.on('modal:closed', () => {
  modal.render({
    isOpen: false
  })
})

// Каталог
events.on('products:changed', () => {
  const cardsArray: HTMLElement[] = products.allProducts.map(product => {
    const card = new CardCatalog(cloneTemplate<HTMLElement>('#card-catalog'), { onClick() {
      events.emit('card-catalog:clicked', product)
    }})

    return card.render({
      title: product.title,
      price: formatPrice(product.price),
      image: `${CDN_URL}${product.image}`,
      category: product.category
    })
  })
  gallery.render({ catalog: cardsArray })
})

// Подробное отображение карточки
events.on('card-catalog:clicked', (product: IProduct) => {
  products.inspectedProduct = product
})

events.on('product:inspected', () => {
  const product = products.inspectedProduct
  if (!product) return

  const canAddToCart = product.price !== null
  let buttonText
  if (!canAddToCart) {
    buttonText = 'Недоступно'
  } else if (checkout.isProductInCheckout(product.id)) {
    buttonText = 'Удалить из корзины'
  } else {
    buttonText = 'Купить'
  }

  modal.render({
    content: preview.render({
      title: product.title,
      price: formatPrice(product.price),
      image: `${CDN_URL}${product.image}`,
      category: product.category,
      text: product.description,
      buttonText,
      canAddToCart
    }),
    isOpen: true
  })
})

// Корзина
// Добавление товара через кнопку в карточке-превью
events.on('card-preview:button-clicked', () => {
  const product = products.inspectedProduct
  if (!product) return

  if (checkout.isProductInCheckout(product.id)) {
    checkout.deleteProduct(product)
  } else {
    checkout.addProduct(product)
  }
  
  modal.render({ isOpen: false })
})

// Изменение модели данных Корзины
function updateBasket() {
  const basketCardsArray: HTMLElement[] =  checkout.productsInCheckout.map((product, i) => {
    const basketCard = new CardBasket(cloneTemplate<HTMLElement>('#card-basket'), {onClick() {
      events.emit('card-basket:delete-clicked', product)
    },})

    return basketCard.render({
      title: product.title,
      price: formatPrice(product.price),
      index: String(i + 1)
    })
  })

  const canOrder = basketCardsArray.length > 0
  basket.render({
      basketList: basketCardsArray,
      basketSum: checkout.getSum(),
      canOrder
  })
}

updateBasket() // До события checkout:changed для disabled на кнопке "Оформить" при первом открытии корзины

events.on('checkout:changed', () => {
  header.render({
    counter: checkout.getQuantity()
  })

  updateBasket()
})

// Кнопка открытия корзины в хедере
events.on('header:basket-clicked', () => {
  modal.render({
    content: basket.render(),
    isOpen: true
  })
})

events.on('card-basket:delete-clicked', (product: IProduct) => {
  checkout.deleteProduct(product)
})

// Формы

// Тип оплаты
events.on('order:payment-clicked', (payment: Partial<IBuyer>) => {
  buyer.setBuyerInfo(payment)
})

// Данные из инпутов
const formTypes: string[] = ['order', 'contacts']
const inputFields = ['address', 'email', 'phone'] as const

formTypes.forEach(type => {
  events.on(`${type}:input`, (inputData: {field: string, value: string}) => {
    const field = inputFields.find(name => name === inputData.field)
    if (!field) return

    buyer.setBuyerInfo({ [field]: inputData.value })
  })
})

function renderOrderForm(errorsList: ValidationErrors) {
  const errors = errorsList.payment || errorsList.address

  return orderForm.render({
    payment: buyer.buyerInfo.payment,
    address: buyer.buyerInfo.address,
    errors,
    isValid: !errors
  })
}

function renderContactsForm(errorsList: ValidationErrors) {
  const errors = errorsList.email || errorsList.phone

  return contactsForm.render({
    email: buyer.buyerInfo.email,
    phone: buyer.buyerInfo.phone,
    errors,
    isValid: !errors
  })
}

events.on('buyer:info-changed', () => {
  const errorsList = buyer.validateData()

  renderOrderForm(errorsList)
  renderContactsForm(errorsList)
})

events.on('basket:checkout-clicked', () => {
  modal.render({
    content: renderOrderForm(buyer.validateData()),
    isOpen: true
  })
})

events.on('order:submitted', () => {
  modal.render({
    content: renderContactsForm(buyer.validateData()),
    isOpen: true
  })
})

// Успешный заказ
events.on('contacts:submitted', async () => {
  const buyerInfo = buyer.buyerInfo
  const productsIds = checkout.productsInCheckout.map(product => product.id)

  const orderInfo: IOrderRequest = {...buyerInfo, total: checkout.getSum(), items: productsIds}

  try {
    const post = await communication.postData(orderInfo)

    modal.render({
      content: successOrder.render({
      orderSum: post.total
      }),
      isOpen: true
    })

    buyer.cleanData()
    checkout.cleanAll()
  } catch(error) {
      console.error('Ошибка при отправке созданного заказа на сервер', error)
  }
})

events.on('success-order:closed', () => {
  modal.render({
    isOpen: false
  })
})

try {
  const response = await communication.getData()
  products.allProducts = response.items
} catch(error) {
  console.error('Ошибка при получении товаров с сервера:', error)
}