
// =====================================
// 映画一覧を取得する関数（GET）
// =====================================
async function getMovies() {
    try {
        const sortOrder = document.getElementById("sort-order").value;

        const response = await fetch(
            `/api/movies?sort=${sortOrder}`
        );

        if (!response.ok) {
            throw new Error("映画の取得に失敗しました");
        }

        const movies = await response.json();

        displayMovies(movies);

    } catch (error) {
        console.error("エラーが発生しました：", error);

        const movieList = document.getElementById("movie-list");
        movieList.textContent = "映画情報を取得できませんでした。";
    }
}


// 並び替え条件が変更されたとき
document.getElementById("sort-order").addEventListener(
    "change",
    function () {
        getMovies();
    }
);


// =====================================
// 映画一覧をHTMLに表示する関数
// =====================================
function displayMovies(movies) {

    const movieList = document.getElementById("movie-list");

    movieList.replaceChildren();

    if (movies.length === 0) {
        movieList.textContent = "映画が登録されていません。";
        return;
    }

    movies.forEach(movie => {

        const movieItem = document.createElement("div");
        movieItem.classList.add("movie-card");

        // 映画タイトル
        const title = document.createElement("h3");
        title.textContent = movie.title;

        // 監督
        const director = document.createElement("p");
        director.textContent = "監督：" + movie.director;

        // ジャンル
        const genre = document.createElement("p");
        genre.textContent = "ジャンル：" + movie.genre;

        // 公開年
        const year = document.createElement("p");
        year.textContent = "公開年：" + movie.year;

        // 評価
        const rating = document.createElement("p");
        const stars = "★".repeat(movie.rating);
        const emptyStars = "☆".repeat(5 - movie.rating);
        rating.textContent = "評価：" + stars + emptyStars;

        // 編集ボタン
        const editButton = document.createElement("button");
        editButton.textContent = "編集";
        editButton.type = "button";

        editButton.addEventListener("click", function() {
            window.location.href = `/edit/${movie.id}`;
        });

        // 削除ボタン
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "削除";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteMovie(movie.id);
        });

        // 映画情報を追加
        movieItem.appendChild(title);
        movieItem.appendChild(director);
        movieItem.appendChild(genre);
        movieItem.appendChild(year);
        movieItem.appendChild(rating);
        movieItem.appendChild(editButton);
        movieItem.appendChild(deleteButton);

        movieList.appendChild(movieItem);
    });
}


// =====================================
// 映画の削除（DELETE）
// =====================================

async function deleteMovie(movieId) {

    // 削除前に確認
    const confirmed = confirm("この映画を削除しますか？");

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/api/movies/${movieId}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("映画の削除に失敗しました");
        }

        // 映画一覧を更新
        await getMovies();

    } catch (error) {
        console.error("エラーが発生しました：", error);
        alert(error.message);
    }
}


// =====================================
// TMDBから取得した映画の登録（POST）
// =====================================

async function registerTMDBMovie(movie) {

    // TMDBの検索結果から登録用データを作成
    const movieData = {
        tmdb_id: movie.tmdb_id ?? movie.id,
        title: movie.title,
        year: movie.release_date
            ? Number(movie.release_date.substring(0, 4))
            : null,
        overview: movie.overview || "",
        poster_path: movie.poster_path || null
    };

    try {
        const response = await fetch("/api/movies/from-tmdb", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(movieData)
        });

        // レスポンスのJSONを取得
        const result = await response.json();

        // 重複登録の場合
        if (response.status === 409) {
            alert("この映画はすでに登録されています。");
            return;
        }

        // エラーが発生した場合
        if (!response.ok) {
            throw new Error(
                result.detail || "映画の登録に失敗しました。"
            );
        }

        // 登録成功
        alert("映画を登録しました。");

        // 映画一覧を更新
        await getMovies();

    } catch (error) {

        console.error("エラーが発生しました：", error);

        alert(error.message);
    }
}


// =====================================
// 最初に映画一覧を取得する
// =====================================

getMovies();
