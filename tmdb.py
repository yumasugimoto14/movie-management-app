import os
import httpx
from dotenv import load_dotenv

# .envファイルから環境変数を読み込む
load_dotenv()

# API Read Access Tokenを取得
ACCESS_TOKEN = os.getenv("TMDB_ACCESS_TOKEN")

# TMDBの映画検索API
URL = "https://api.themoviedb.org/3/search/movie"


GENRE_MAP = {
    28: "アクション",
    12: "アドベンチャー",
    16: "アニメーション",
    35: "コメディ",
    18: "ドラマ",
    27: "ホラー",
    878: "SF",
    10749: "ロマンス",
    53: "スリラー",
    99: "ドキュメンタリー"
}


def search_tmdb_movies(title):
    # APIキーの確認
    if not ACCESS_TOKEN:
        raise RuntimeError("TMDB_ACCESS_TOKENが設定されていません。")

    # 認証情報を設定
    headers = {
        "Authorization": f"Bearer {ACCESS_TOKEN}",
        "accept": "application/json"
    }

    # 検索条件を設定
    params = {
        "query": title,
        "language": "ja-JP"
    }

    # GETリクエストを送信
    response = httpx.get(
        URL,
        headers=headers,
        params=params,
        timeout=10.0
    )

    # HTTPエラーを確認
    response.raise_for_status()

    # JSONデータを取得
    data = response.json()

    # 映画情報だけを取り出す
    movies = []

    for movie in data.get("results", []):
        poster_path = movie.get("poster_path")

        genre_ids = movie.get("genre_ids", [])

        genres = [
            GENRE_MAP[genre_id]
            for genre_id in genre_ids
            if genre_id in GENRE_MAP
        ]

        movies.append({
            "tmdb_id": movie.get("id"),
            "title": movie.get("title"),
            "release_date": movie.get("release_date"),
            "overview": movie.get("overview"),
            "genres": genres,
            "poster_url": (
                f"https://image.tmdb.org/t/p/w500{poster_path}"
                if poster_path else None
            )
        })

    return movies
