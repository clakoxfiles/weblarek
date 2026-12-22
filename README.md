https://github.com/clakoxfiles/weblarek

# Проектная работа "Веб-ларек"

Стек: HTML, SCSS, TS, Vite

Структура проекта:
- src/ — исходные файлы проекта
- src/components/ — папка с JS компонентами
- src/components/base/ — папка с базовым кодом

Важные файлы:
- index.html — HTML-файл главной страницы
- src/types/index.ts — файл с типами
- src/main.ts — точка входа приложения
- src/scss/styles.scss — корневой файл стилей
- src/utils/constants.ts — файл с константами
- src/utils/utils.ts — файл с утилитами

## Установка и запуск
Перед запуском создайте в корне проекта файл `.env` и укажите адрес сервера API:

```
VITE_API_ORIGIN=https://larek-api.nomoreparties.co
```

Для установки и запуска проекта необходимо выполнить команды

```
npm install
npm run dev
```

или

```
yarn
yarn dev
```
## Сборка

```
npm run build
```

или

```
yarn build
```
# Интернет-магазин «Web-Larёk»
«Web-Larёk» — это интернет-магазин с товарами для веб-разработчиков, где пользователи могут просматривать товары, добавлять их в корзину и оформлять заказы. Сайт предоставляет удобный интерфейс с модальными окнами для просмотра деталей товаров, управления корзиной и выбора способа оплаты, обеспечивая полный цикл покупки с отправкой заказов на сервер.

## Архитектура приложения

Код приложения разделен на слои согласно парадигме MVP (Model-View-Presenter), которая обеспечивает четкое разделение ответственности между классами слоев Model и View. Каждый слой несет свой смысл и ответственность:

Model - слой данных, отвечает за хранение и изменение данных.  
View - слой представления, отвечает за отображение данных на странице.  
Presenter - презентер содержит основную логику приложения и  отвечает за связь представления и данных.

Взаимодействие между классами обеспечивается использованием событийно-ориентированного подхода. Модели и Представления генерируют события при изменении данных или взаимодействии пользователя с приложением, а Презентер обрабатывает эти события используя методы как Моделей, так и Представлений.

### Базовый код

#### Класс Component
Является базовым классом для всех компонентов интерфейса.
Класс является дженериком и принимает в переменной `T` тип данных, которые могут быть переданы в метод `render` для отображения.

Конструктор:  
`constructor(container: HTMLElement)` - принимает ссылку на DOM элемент за отображение, которого он отвечает.

Поля класса:  
`container: HTMLElement` - поле для хранения корневого DOM элемента компонента.

Методы класса:  
`render(data?: Partial<T>): HTMLElement` - Главный метод класса. Он принимает данные, которые необходимо отобразить в интерфейсе, записывает эти данные в поля класса и возвращает ссылку на DOM-элемент. Предполагается, что в классах, которые будут наследоваться от `Component` будут реализованы сеттеры для полей с данными, которые будут вызываться в момент вызова `render` и записывать данные в необходимые DOM элементы.  
`setImage(element: HTMLImageElement, src: string, alt?: string): void` - утилитарный метод для модификации DOM-элементов `<img>`


#### Класс Api
Содержит в себе базовую логику отправки запросов.

Конструктор:  
`constructor(baseUrl: string, options: RequestInit = {})` - В конструктор передается базовый адрес сервера и опциональный объект с заголовками запросов.

Поля класса:  
`baseUrl: string` - базовый адрес сервера  
`options: RequestInit` - объект с заголовками, которые будут использованы для запросов.

Методы:  
`get(uri: string): Promise<object>` - выполняет GET запрос на переданный в параметрах ендпоинт и возвращает промис с объектом, которым ответил сервер  
`post(uri: string, data: object, method: ApiPostMethods = 'POST'): Promise<object>` - принимает объект с данными, которые будут переданы в JSON в теле запроса, и отправляет эти данные на ендпоинт переданный как параметр при вызове метода. По умолчанию выполняется `POST` запрос, но метод запроса может быть переопределен заданием третьего параметра при вызове.  
`handleResponse(response: Response): Promise<object>` - защищенный метод проверяющий ответ сервера на корректность и возвращающий объект с данными полученный от сервера или отклоненный промис, в случае некорректных данных.

#### Класс EventEmitter
Брокер событий реализует паттерн "Наблюдатель", позволяющий отправлять события и подписываться на события, происходящие в системе. Класс используется для связи слоя данных и представления.

Конструктор класса не принимает параметров.

Поля класса:  
`_events: Map<string | RegExp, Set<Function>>)` -  хранит коллекцию подписок на события. Ключи коллекции - названия событий или регулярное выражение, значения - коллекция функций обработчиков, которые будут вызваны при срабатывании события.

Методы класса:  
`on<T extends object>(event: EventName, callback: (data: T) => void): void` - подписка на событие, принимает название события и функцию обработчик.  
`emit<T extends object>(event: string, data?: T): void` - инициализация события. При вызове события в метод передается название события и объект с данными, который будет использован как аргумент для вызова обработчика.  
`trigger<T extends object>(event: string, context?: Partial<T>): (data: T) => void` - возвращает функцию, при вызове которой инициализируется требуемое в параметрах событие с передачей в него данных из второго параметра.

### Данные

#### Типы
##### Тип оплаты
```ts
type TPayment = 'card' | 'cash' | ''
```

##### Тип валидации
Берет ключи из интерфейса IBuyer, но делает их необязательными. Значения - строковые сообщения
```ts
type ValidationErrors = Partial<Record<keyof IBuyer, string>>
```

##### Тип имени поля формы
```ts
type TFormName = Exclude<keyof IBuyer, 'payment'>
```

#### Интерфейсы
##### Интерфейс продукта
```ts
interface IProduct {
  id: string
  title: string
  image: string
  category: string
  price: number | null
  description: string
}
```

##### Интерфейс покупателя
```ts
interface IBuyer {
  payment: TPayment
  address: string
  email: string
  phone: string
}
```

##### Интерфейс продуктов с сервера
```ts
interface IProductList {
  total: number
  items: IProduct[]
}
```

##### Интерфейс запроса на сервер
```ts
interface IOrderRequest extends IBuyer {
  total: number
  items: string[]
}
```

##### Интерфейс успешной отправки заказа на сервер
```ts
interface IOrderSuccess {
    id: string
    total: number
}
```

##### Интерфейс данных поля инпута
```ts
interface IFormInput {
    field: TFormName,
    value: string
}
```

### Модели данных
#### Класс "Каталог на главной странице"
  ##### Коллекции для хранения данных (Без доступа снаружи):
    - Массив товаров: Интерфейс "Товар"[]
    - Выбранная карточка: Интерфейс "Товар" | null

  ##### Конструктор
    - events: IEvents - брокер событий
  ```ts
  constructor(events: IEvents)
  ```

  ##### Методы
    - Сохранение массива товаров (Эмит события products:changed)
    - Получение массива товаров
    - Получение товара по ID
    - Сохранение товара для подробного отображения (Эмит события product:inspected)
    - Получение товара для подробного отображения

  ```ts
  class Products {
    private _allProducts: IProduct[]
    private _inspectedProduct: IProduct | null

    set allProducts(array: IProduct[])
    set inspectedProduct(product: IProduct | null)

    get allProducts(): IProduct[]
    get inspectedProduct(): IProduct | null

    getProductById(id: string): IProduct | undefined
  }
  ```

#### Класс "Корзина"
  ##### Коллекции для хранения данных (Без доступа снаружи):
    - Массив товаров: Интерфейс "Товар"[]

  ##### Конструктор
    - events: IEvents - брокер событий
  ```ts
  constructor(events: IEvents)
  ```

  ##### Методы
    - Получение массива товаров в корзине
    - Добавить товар (Эмит события checkout:changed)
    - Удалить товар (Эмит события checkout:changed)
    - Очистить корзину (Эмит события checkout:changed)
    - Получить сумму всех товаров
    - Получить количество всех товаров
    - Проверить наличие товара в корзине

  ```ts
  class Checkout {
    private _productsInCheckout: IProduct[]

    get productsInCheckout(): IProduct[]

    addProduct(product: IProduct): void
    deleteProduct(product: IProduct): void
    cleanAll(): void

    getSum(): number
    getQuantity(): number
    
    isProductInCheckout(id: string): boolean
  }
  ```

#### Класс "Покупатель"
  ##### Коллекции для хранения данных (Без доступа снаружи):
    - Объект данных о покупателе: Интерфейс "Покупатель"

  ##### Конструктор
    - events: IEvents - брокер событий
  ```ts
  constructor(events: IEvents)
  ```

  ##### Методы
    - Сохранение данных о покупателе (Эмит события buyer:info-changed)
    - Получение данных о покупателе
    - Очистка данных о покупателе (Эмит события buyer:info-changed)
    - Валидация данных о покупателе

  ```ts
  class Buyer {
    private _buyerInfo: IBuyer

    setBuyerInfo(fieldsToChange: Partial<IBuyer>): void // Имеет возможность перезаписывать любые поля не затрагивая уже имеющиейся данные
    get buyerInfo(): IBuyer

    cleanData(): void
    validateData(): ValidationErrors // Если ошибок нет - вернет пустой объект
  }
  ```

### Слой коммуникации
#### Класс "Запрос и отправка на сервер"
  ##### Конструктор (Внешние данные): 
    - Объект соответсвующий интерфейсу `IApi`
  ##### Методы
    - Запрос объекта с количество продуктов и всеми продуктами с сервера
    - Отправка данных о заказе
  ```ts
  class Communication {
    private api: IApi
    
    constructor(api: IApi) {
      this.api = api
    }

    getData(): Promise<IProductList>
    postData(order: IOrderRequest): Promise<IOrderSuccess>
  }
  ```

### Слой представления (View)
#### Класс "Header"
  ##### Интерфейс для передачи в Component
  ```ts
  interface IHeader {
    counter: number
  }
  ```

  ##### Конструктор
    - events: IEvents - брокер событий
    - container: HTMLElement - корневой элемент хедера
  ```ts
  constructor(events: IEvents, container: HTMLElement)
  ```

  ##### Элементы
    - Кнопка корзины
    - Счетчик товаров в корзине

  ##### Методы
    - Сеттер счетчика
  
  ```ts
  class Header extends Component<IHeader> {
    protected basketButton: HTMLButtonElement
    protected counterElement: HTMLElement

    set counter(value: number)
  }
  ```

#### Класс "Gallery"
  ##### Интерфейс для передачи в Component
  ```ts
  interface IGallery {
    catalog: HTMLElement[]
  }
  ```

  ##### Конструктор
    - container: HTMLElement - корневой элемент галереи (каталога карточек)
  ```ts
  constructor(container: HTMLElement)
  ```

  ##### Элементы
    - Корневой элемент

  ##### Методы
    - Сеттер каталога

  ```ts
  class Gallery extends Component<IGallery> {
    set catalog(elements: HTMLElement[])
  }
  ```

#### Класс "Modal"
  ##### Интерфейс для передачи в Component
  ```ts
  interface IModal {
    content: HTMLElement,
    isOpen: boolean
  }
  ```

  ##### Конструктор
    - events: IEvents - брокер событий
    - container: HTMLElement - корневой элемент модального окна
  ```ts
  constructor(events: IEvents, container: HTMLElement)
  ```

  ##### Элементы
    - Кнопка закрытия модального окна
    - Контейнер для контента

  ##### Методы
    - Сеттер контента
    - Сеттер состояния модального окна (открыто или закрыто)
  
  ```ts
  class Modal extends Component<IModal> {
    protected closeButtonElement: HTMLButtonElement
    protected contentContainerElement: HTMLElement

    set content(element: HTMLElement)
    set isOpen(value: boolean)
  }
  ```

#### Класс "Basket"
  ##### Интерфейс для передачи в Component
  ```ts
  interface IBasket {
    basketList: HTMLElement[],
    basketSum: number,
    canOrder: boolean
  }
  ```

  ##### Конструктор
    - events: IEvents - брокер событий
    - container: HTMLElement - шаблон корзины
  ```ts
  constructor(events: IEvents, container: HTMLElement)
  ```

  ##### Элементы
    - Список элементов корзины
    - Кнопка "Оформить"
    - Элемент отображения суммы заказа

  ##### Методы
    - Сеттер списка элементов 
    - Сеттер суммы заказа
    - Сеттер кнопки оформить (disabled или нет)

  ```ts
  class Basket extends Component<IBasket> {
    protected basketListElement: HTMLElement
    protected basketButtonElement: HTMLButtonElement
    protected basketSumElement: HTMLElement

    set basketList(elements: HTMLElement[])
    set basketSum(value: number)
    set canOrder(value: boolean)
  }
  ```

#### Класс "SuccessOrder"
  ##### Интерфейс для передачи в Component
  ```ts
  interface ISuccessOrder {
    orderSum: number
  }
  ```

  ##### Конструктор
    - events: IEvents - брокер событий
    - container: HTMLElement - шаблон успешного заказа
  ```ts
  constructor(events: IEvents, container: HTMLElement)
  ```

  ##### Элементы
    - Элемент описания (Сумма заказа)
    - Кнопка закрытия

  ##### Методы
    - Сеттер суммы заказа
  
  ```ts
  class SuccessOrder extends Component<ISuccessOrder> {
    protected orderDescriptionElement: HTMLElement
    protected closeButtonElement: HTMLButtonElement

    set orderSum(value: number)
  }
  ```

#### Абстрактный класс "Card"
  ##### Интерфейс для передачи в Component
  ```ts
  interface ICard {
      title: string,
      price: string
  }
  ```

  ##### Конструктор
    - container: HTMLElement - корневой элемент карточки
  ```ts
  constructor(container: HTMLElement)
  ```

  ##### Элементы
    - Название карточки
    - Цена карточки

  ##### Методы
    - Сеттер названия
    - Сеттер цены

  ##### Краткое описание
    - Родительский класс для CardBasket и абстрактного суб-класса CardWithImage
  
  ```ts
  abstract class Card<T> extends Component<T & ICard> {
    protected titleElement: HTMLElement
    protected priceElement: HTMLElement

    set title(value: string)
    set price(value: string)
  }
  ```

#### Абстрактный класс "CardWithImage"
  ##### Интерфейс для передачи в Card
  ```ts
  interface ICardWithImage {
    image: string,
    category: string
  }
  ```

  ##### Конструктор
    - container: HTMLElement - корневой элемент карточки
  ```ts
  constructor(container: HTMLElement)
  ```

  ##### Элементы
    - Картинка
    - Категория

  ##### Методы
    - Сеттер картинки
    - Сеттер категории и класса для соответствующего оформления категории

  ##### Краткое описание
    - Родительский класс для CardCatalog и CardPreview, который наследуется от Card
  
  ```ts
  abstract class CardWithImage<T> extends Card<T & ICardWithImage> {
    protected imageElement: HTMLImageElement
    protected categoryElement: HTMLElement

    set image(src: string)
    set category(value: string)
  }
  ```

#### Класс "CardBasket"
  ##### Интерфейс для передачи в Card
  ```ts
  interface ICardBasket {
    index: string
  }
  ```

  ##### Интерфейс событий
  ```ts
  interface ICardBasketActions {
    onClick(): void
  }
  ```

  ##### Конструктор
    - container: HTMLElement - шаблон карточки в корзине
    - actions: ICardBasketActions - объект с обработчиком клика по кнопке удаления
  ```ts
  constructor(container: HTMLElement, actions: ICardBasketActions)
  ```

  ##### Элементы
    - Индекс товара в корзине
    - Кнопка удаления товара

  ##### Методы
    - Сеттер индекса

  ```ts
  class CardBasket extends Card<ICardBasket> {
    protected itemIndexElement: HTMLElement
    protected deleteButtonElement: HTMLButtonElement

    set index(value: string)
  }
  ```

#### Класс "CardCatalog"
  ##### Интерфейс событий
  ```ts
  interface ICardCatalogActions {
    onClick(): void
  }
  ```

  ##### Конструктор
    - container: HTMLElement - шаблон карточки каталога
    - actions: ICardCatalogActions - объект с обработчиком клика по карточке
  ```ts
  constructor(container: HTMLElement, actions: ICardCatalogActions)
  ```

  ##### Элементы
    - Кнопка открытия подробной карточки

  ##### Методы
    - Наследует все от CardWithImage

#### Класс "CardPreview"
  ##### Интерфейс для передачи в CardWithImage
  ```ts
  interface ICardPreview {
    text: string,
    canAddToCart: boolean,
    buttonText: string
  }
  ```

  ##### Конструктор
    - events: IEvents - брокер событий
    - container: HTMLElement - шаблон подробной карточки
  ```ts
  constructor(events: IEvents, container: HTMLElement)
  ```

  ##### Элементы
    - Элемент для текста - описания
    - Кнопка "В корзину" или "Удалить из корзины"

  ##### Методы
    - Сеттер текста
    - Сеттер состояния disabled кнопки (Если цена - Бесценно)
    - Сеттер текста в кнопке

  ```ts
  class CardPreview extends CardWithImage<ICardPreview> {
    protected textElement: HTMLElement
    protected toBasketButtonElement: HTMLButtonElement

    set text(value: string)
    set canAddToCart(value: boolean)
    set buttonText(value: string)
  }
  ```

#### Абстрактный класс "Form"
  ##### Интерфейс для передачи в Component
  ```ts
  interface IForm {
    isValid: boolean,
    errors: string
  } 
  ```

  ##### Конструктор
    - events: IEvents - брокер событий
    - container: HTMLFormElement - корневой элемент формы
  ```ts
  constructor(events: IEvents, container: HTMLFormElement)
  ```

  ##### Элементы
    - Кнопка "Submit"
    - Элемент отобрадения ошибок

  ##### Методы
    - Сеттер переключения disabled состояния кнопки
    - Сеттер ошибок

  ```ts
  abstract class Form<T> extends Component<T & IForm> {
    protected submitButtonElement: HTMLButtonElement
    protected formErrorsElement: HTMLElement

    set isValid(value: boolean)
    set errors(value: string)
  }
  ```

#### Класс "FormOrder"
  ##### Интерфейс для передачи в Form
  ```ts
  interface IFormOrder {
    payment: TPayment,
    address: string
  }
  ```

  ##### Конструктор
    - events: IEvents - брокер событий
    - container: HTMLFormElement - шаблон формы заказа
  ```ts
  constructor(events: IEvents, container: HTMLFormElement)
  ```

  ##### Элементы
    - Кнопка оплаты картой
    - Кнопка оплаты наличными
    = Поле адреса

  ##### Методы
    - Сеттер для переключения класса-модификатора для кнопок оплаты
    - Сеттер адреса

  ```ts
  class FormOrder extends Form<IFormOrder> {
    protected cardButtonElement: HTMLButtonElement
    protected cashButtonElement: HTMLButtonElement
    protected addressElement: HTMLInputElement

    set payment(value: TPayment)
    set address(value: string)
  }
  ```

  #### Класс "FormContacts"
  ##### Интерфейс для передачи в Form
  ```ts
  interface IFormContacts {
    email: string,
    phone: string
  }
  ```

  ##### Конструктор
    - events: IEvents - брокер событий
    - container: HTMLFormElement - шаблон формы контактов
  ```ts
  constructor(events: IEvents, container: HTMLFormElement)
  ```

  ##### Элементы
    - Поле e-mail
    - Поле номера телефона

  ##### Методы
    - Сеттер e-mail
    - Сеттер номера телефона

  ```ts
  class FormContacts extends Form<IFormContacts> {
    protected emailElement: HTMLInputElement
    protected phoneElement: HTMLInputElement

    set email(value: string)
    set phone(value: string)
  }
  ```

### События
#### Products
  - Изменился массив товаров каталога <(products:changed)>
  - Изменился товар для подробного отображения <(product:inspected)>

#### Checkout
  - Изменилось содержимое корзины <(checkout:changed)>

#### Buyer
  - Изменились данные покупателя <(buyer:info-changed)>

#### Header
  - Пользователь нажал на кнопку корзины в шапке <(header:basket-clicked)>

#### Modal
  - Пользователь нажал на кнопку закрытия модального окна или вне модального окна <(modal:closed)>

#### Basket
  - Пользователь нажал на кнопку оформить <(basket:checkout-clicked)>

#### SuccessOrder 
  - Пользователь нажал на кнопку закрытия модального окна с уведомлением об успешном заказе <(success-order:closed)>  

#### CardBasket
  - Пользователь нажал на кнопку удаления товара из корзины <(card-basket:delete-clicked)>, данные: Объект товара (IProduct).

#### CardCatalog
  - Пользователь нажал на карточку - открылось подробное отображение товара <(card-catalog:clicked)>, данные: Объект товара (IProduct).

#### CardPreview
  - Пользователь нажал на кнопку "В корзину" - <(card-preview:button-clicked)>

#### Form
  - Пользователь нажал на кнопку типа "Submit" - <(${order | contacts}:submitted)>
  - Пользователь вводит данные в поля ввода - <(${order | contacts}:input)>, данные: { field: имя поле ввода, value: значение }

#### FormOrder
  - Пользователь нажал на кнопку выбора типа оплаты - <(order:payment-clicked)>, данные: { payment: тип оплаты (card | cash) }

### Презентер
  Подход: один презентер в main.ts
