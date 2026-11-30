
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("tmdb-search-form");
    const input = document.getElementById("tmdb-search-input");
    const results = document.getElementById("tmdb-search-results");
    const searchButton = form.querySelector("button");

    // 検索中かどうかを管理
    let isSearching = false;

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        const keyword = input.value.trim();

        if (!keyword) {
            return;
        }

        // 二重送信を防止
        if (isSearching) {
            return;
        }

        isSearching = true;

        // 検索ボタンを無効化
        searchButton.disabled = true;
        searchButton.textContent = "検索中...";

        results.replaceChildren();

        const loading = document.createElement("p");
        loading.textContent = "検索中...";
        results.appendChild(loading);

        try {

            const response = await fetch(
                `/api/tmdb/search?q=${encodeURIComponent(keyword)}`
            );

            if (!response.ok) {
                let errorMessage =
                    "映画情報の取得に失敗しました。";

                try {
                    const errorData = await response.json();
                    errorMessage =
                        errorData.detail || errorMessage;
                } catch {
                    // JSONとして解析できない場合は初期メッセージを使用
                }

                throw new Error(errorMessage);
            }

            const data = await response.json();

            displayMovies(data.results);

        } catch (error) {

            console.error(error);

            results.replaceChildren();

            const message = document.createElement("p");
            message.textContent = error.message;

            results.appendChild(message);

        } finally {

            // 検索状態を解除
            isSearching = false;

            // 検索ボタンを元に戻す
            searchButton.disabled = false;
            searchButton.textContent = "検索";
        }
    });

    function displayMovies(movies) {

        results.replaceChildren();

        if (!movies || movies.length === 0) {
            const message = document.createElement("p");
            message.textContent =
                "映画が見つかりませんでした。";

            results.appendChild(message);
            return;
        }

        movies.forEach((movie) => {

            const movieElement = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = movie.title || "タイトル不明";

            const releaseDate = document.createElement("p");
            releaseDate.textContent =
                `公開日：${movie.release_date || "不明"}`;

            // ジャンル
            const genre = document.createElement("p");
            genre.textContent =
                `ジャンル：${movie.genres && movie.genres.length > 0
                    ? movie.genres.join("、")
                    : "不明"}`;

            const overview = document.createElement("p");
            overview.textContent =
                movie.overview || "あらすじはありません。";

            movieElement.appendChild(title);
            movieElement.appendChild(releaseDate);
            movieElement.appendChild(overview);
            movieElement.appendChild(genre);

            if (movie.poster_url) {

                const poster = document.createElement("img");

                poster.src = movie.poster_url;
                poster.alt = movie.title || "映画ポスター";
                poster.width = 120;

                movieElement.appendChild(poster);
            }

            const registerButton =
                document.createElement("button");

            registerButton.textContent = "映画を登録";

            registerButton.addEventListener("click", async () => {
                await registerTMDBMovie(movie);
            });

            movieElement.appendChild(registerButton);

            results.appendChild(movieElement);
        });
    }
});
