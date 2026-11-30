import os 
import httpx
from dotenv import load_dotenv


# .envファイルから環境変数を読み込む
load_dotenv()

# API Read Access Tokenを取得する
ACCESS_TOKEN = os.getenv("TMDB_ACCESS_TOKEN")

# TMDBの映画検索API
URL = "https://api.themoviedb.org/3/search/movie"


def search_movie(title):
    # APIキーが設定されているか確認
    if not ACCESS_TOKEN:
        print("API Read Access Tokenが設定されていません。")
        return None

    # 認証情報をヘッダーに設定
    headers = {
        "Authorization": f"Bearer {ACCESS_TOKEN}",
        "accept": "application/json"
    }

    # APIに送信するパラメータ
    params = {
        "query": title,
        "language": "ja-JP"
    }

    try:
        # GETリクエストを送信
        response = httpx.get(
            URL,
            headers=headers,
            params=params,
            timeout=10.0
        )

        # HTTPエラーが発生した場合に例外発生させる
        response.raise_for_status()

        # JSON形式のレスポンスをPythonのデータに変換
        data = response.json()

        return data

    except httpx.HTTPStatusError as e:
        print(f"HTTPエラーが発生しました：{e.response.status_code}")
        return None

    except httpx.RequestError as e:
        print(f"通信エラーが発生しました：{e}")
        return None


if __name__ == "__main__":
    # 映画を検索する
    result = search_movie("インセプション")

    if result:
        print(result)