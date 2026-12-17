// 3.4. Состояние
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

//   Вспомогательные Функции ====================
function createRow(book) {
  const $tr = $("<tr>", {
    class: "book",
    "data-id": book.id,
    "data-genre": book.genre,
    "data-available": book.available
  });
  
  // Добавляем проверку
  const btnText = book.available ? "Взять" : "Выдана";
  // const btnDisabled = book.available ? "" : "disabled"; // (нативный вариант)

  $tr.append(
    $("<td>", { class: "title", text: book.title }),
    $("<td>", { class: "author", text: book.author }),
    $("<td>", { class: "year", text: book.year }),
    $("<td>", { class: "genre", text: book.genre }),
    $("<td>", { class: "rating", text: book.rating }),
    $("<td>").append(
      $("<button>", {
        class: "take",
        type: "button",
        text: btnText,
        disabled: !book.available
      })
    )
  );

  return $tr;
}

function renderCatalog(list) {
  const $tbody = $("#books tbody");
  $tbody.empty(); 
  list.forEach(book => $tbody.append(createRow(book)));
}

// 3.4. Функция refresh
function refresh() {
  renderCatalog(library.find(state));
}

//         4.3. ВХОД И ВЫХОД 
function renderAuth() {
  const $auth = $("#auth");
  if (library.currentUser) {
    $auth.html(`Здравствуйте, ${library.currentUser.name}! <button id="logout-btn" type="button">Выйти</button>`);
    
    // Обработчик для кнопки "Выйти"
    $("#logout-btn").on("click", () => {
      library.logout();
      renderAuth();
      renderMyBooks();
      renderHistory();
      refresh();
    });
  } else {
    $auth.html(`Гость. <button id="login-btn" type="button">Войти</button>`);
  }
}

// Функция для показа сообщений (системных)
function showMessage(text, isError = false) {
  const $msg = $("#message");
  $msg.text(text)
      .css({
        background: isError ? "#ffcdd2" : "#c8e6c9",
        borderColor: isError ? "#c62828" : "#388e3c"
      })
      .removeClass("hidden");

  setTimeout(() => $msg.addClass("hidden"), 3000);
}

//       3.5 / 4.5. Мои Книги И История
function renderMyBooks() {
  const $list = $("#my-list");
  $list.empty();
  if (!library.currentUser) {
    $list.html("<li>Войдите, чтобы увидеть свои книги</li>");
    return;
  }

  const activeLoans = library.getActiveLoans(library.currentUser.id);
  if (activeLoans.length === 0) {
    $list.html("<li>У вас нет активных выдач</li>");
    return;
  }

  activeLoans.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    if (book) {
      const $li = $("<li>").css("marginBottom", "10px");
      // Кнопка "Вернуть" (4.5)
      $li.html(`${book.title} — взята ${loan.takenAt} `)
         .append(
           $("<button>", {
             class: "return-btn",
             type: "button",
             "data-loan-id": loan.id,
             text: "Вернуть"
           }).css("marginLeft", "10px")
         );
      $list.append($li);
    }
  });
}

function renderHistory() {
  const $historyList = $("#history");
  $historyList.empty();
  if (!library.currentUser) return;

  const history = library.getHistory(library.currentUser.id);
  if (history.length === 0) {
    $historyList.html("<li>История пуста</li>");
    return;
  }

  history.forEach(loan => {
    const book = library.books.find(b => b.id === loan.bookId);
    if (book) {
      // Оценка (4.5)
      const ratingHtml = loan.rating 
        ? "★".repeat(loan.rating) 
        : `<select class="rate-select" data-loan-id="${loan.id}">
             <option value="">Оценить</option>
             <option value="1">1</option><option value="2">2</option>
             <option value="3">3</option><option value="4">4</option><option value="5">5</option>
           </select>`;
           
      $("<li>")
        .html(`${book.title} — оценка: ${ratingHtml}`)
        .appendTo($historyList);
    }
  });
}

//         3.1. ПЕРЕМЕЩЕНИЕ И ШАБЛОНЫ (jQuery)
function doTask31() {
  const $tbody = $("#books tbody");
  const $last = $tbody.children().last();
  if ($last.length) $last.prependTo($tbody);

  const rows = $tbody.children().get();
  rows.sort((a, b) => $(a).find(".title").text().localeCompare($(b).find(".title").text(), "ru"));
  $(rows).appendTo($tbody);

  const $myList = $("#my-list");
  const $tmpl = $("<li>", { text: "Книга из шаблона (3.1)" });
  $myList.append($tmpl.clone());
  $myList.append($tmpl.clone());
}

//        3.2. ПОДПИСКИ НА СОБЫТИЯ (jQuery)
function doTask32() {
  // 1. Кнопка Войти/Закрыть (адаптировано под renderAuth)
  $(document.body).on("click", (e) => {
    if (e.target.id === "login-btn") {
      const $loginSection = $("#login");
      $loginSection.toggleClass("hidden");
      $(e.target).text($loginSection.hasClass("hidden") ? "Войти" : "Закрыть");
    }
  });

  // 2. Закрытие по Esc
  $(document).on("keydown", (e) => {
    if (e.key === "Escape") {
      $("#login").addClass("hidden");
      $("#login-btn").text("Войти");
    }
  });

  // 3. Два обработчика на h1
  const $h1 = $("h1");
  const handler1 = () => console.log("Первый обработчик (будет удален)");
  const handler2 = () => console.log("Второй обработчик (работает)");
  $h1.on("click", handler1);
  $h1.on("click", handler2);
  $h1.off("click", handler1); 

  // 4. Координаты клика
  $(document).on("click", (e) => {
    console.log(`Тип: ${e.type}, Тег: ${e.target.tagName}, X: ${e.clientX}, Y: ${e.clientY}`);
  });
}

//         3.4. ПОИСК И СОРТИРОВКА (4.2 Делегирование)
$('#search-form input[name="q"]').on("input", (e) => {
  state.query = e.target.value;
  refresh();
});

$('#search-form select[name="genre"]').on("change", (e) => {
  state.genre = e.target.value;
  refresh();
});

// 4.2. Делегирование на thead
$("thead").on("click", "th[data-sort]", function () {
  const key = $(this).data("sort");
  if (state.sortKey === key) {
    state.sortDir *= -1;
  } else {
    state.sortKey = key;
    state.sortDir = 1;
  }
  refresh();
});

$("#search-form").on("submit", (e) => {
  e.preventDefault();
  state.query = e.target.q.value;
  state.genre = e.target.genre.value;
  refresh();
});

//            3.5. ВЫДАЧА КНИГ 
$("#books tbody").on("click", "button.take", function () {
  const bookId = Number($(this).closest("tr").data("id"));
  try {
    library.takeBook(bookId);
    refresh(); 
    renderMyBooks(); 
    showMessage("Книга взята!");
  } catch (error) {
    showMessage(error.message, true);
  }
});

//        4.5. ВОЗВРАТ И ОЦЕНКА
$("#my-list").on("click", ".return-btn", function () {
  const loanId = Number($(this).data("loan-id"));
  try {
    library.returnBook(loanId);
    renderMyBooks();
    renderHistory(); 
    refresh();       
    showMessage("Книга возвращена!");
  } catch (error) {
    showMessage(error.message, true);
  }
});

$("#history").on("change", ".rate-select", function () {
  const loanId = Number($(this).data("loan-id"));
  const rating = $(this).val();
  if (!rating) return;

  library.rateLoan(loanId, rating);
  renderHistory();
  showMessage("Оценка сохранена!");
});

//          4.3. ФОРМА ВХОДА
$("#login-form").on("submit", function (e) {
  e.preventDefault();
  const form = this;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  try {
    library.login(data.login, data.password);
    renderAuth();
    renderMyBooks();
    renderHistory();
    refresh();
    form.reset();
    $("#login-error").text("");
    $("#login").addClass("hidden");
    showMessage(`Добро пожаловать, ${library.currentUser.name}!`);
  } catch (error) {
    $("#login-error").text(error.message);
  }
});

//             4.4. ФОРМА ДОБАВЛЕНИЯ КНИГИ
$("#add-form").on("submit", function (e) {
  e.preventDefault();
  const form = this;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData);
  
  data.available = formData.get("available") === "on";

  const $errorP = $("#add-error");

  try {
    library.addBook(data);
    $errorP.text("");
    form.reset();
    refresh();
    showMessage("Книга успешно добавлена!");
  } catch (error) {
    $errorP.text(error.message);
  }
});

// 5.3. Асинхронная инициализация
async function init() {
  try {
    await library.load();

    // 1. Рисуем каталог, мои книги и историю
    renderAuth();
    renderMyBooks();
    renderHistory();
    refresh();

    // 2. Выполняем 3.1 (сортировка и шаблоны)
    doTask31();

    // 3. Включаем 3.2 (события)
    doTask32();
  } catch (error) {
    showMessage("Не удалось загрузить данные: " + error.message, true);
  }
}

init();

// 5.1.2. Логируем ширину окна при resize
$(window).on("resize", () => {
  console.log("window.innerWidth =", window.innerWidth);
});

// 5.1.3. Меняем заголовок вкладки при уходе/возврате
let previousTitle = document.title;

$(document).on("visibilitychange", () => {
  if (document.hidden) {
    previousTitle = document.title;   // запоминаем текущий
    document.title = "Вернись";
  } else {
    document.title = previousTitle;   // возвращаем прежний
  }
});









//      ПРОВЕРКА ПО 3 ПРАКТИКИ 4.1

// document.body.addEventListener("click", () => console.log("BODY"));
// document.querySelector("#books").addEventListener("click", () => console.log("books"));
// document.querySelector("tbody").addEventListener("click", () => console.log("TBODY"));
// document.querySelector("#catalog").addEventListener("click", () => console.log("catalog"));
// document.querySelector("#catalog").addEventListener("click", () => console.log("catalog capture"), true);
// undefined
// ------
// VM19:5 catalog capture
// VM19:3 TBODY
// VM19:2 books
// VM19:4 catalog
// VM19:1 BODY
// app.js:117 Тип: click, Тег: BUTTON, X: 553, Y: 380


// document.body.addEventListener("click", () => console.log("BODY"));
// document.querySelector("tbody").addEventListener("click", (e) => {
//   e.stopPropagation();
//   console.log("TBODY (всплытие остановлено)");
// });
// undefined
// ------
// VM32:4 TBODY (всплытие остановлено)