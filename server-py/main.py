import pymorphy3
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


EN_RU = {
    "NOUN": "Имя существительное",
    "ADJF": "Имя прилагательное (полное)",
    "ADJS": "Имя прилагательное (краткое)",
    "COMP": "Компаратив",
    "VERB": "Глагол (личная форма)",
    "INFN": "Глагол (инфинитив)",
    "PRTF": "Причастие (полное)",
    "PRTS": "Причастие (краткое)",
    "GRND": "Деепричастие",
    "NUMR": "Числительное",
    "ADVB": "Наречие",
    "NPRO": "Местоимение-существительное",
    "PRED": "Предикатив",
    "PREP": "Предлог",
    "CONJ": "Союз",
    "PRCL": "Частица",
    "INTJ": "Междометие",
}
origins = ["http://localhost:3000"]

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


morph = pymorphy3.MorphAnalyzer()


@app.get("/")
def read_root():
    return {"Hello": "World"}


@app.get("/api/pos/ru")
def get_pos_ru(word: str):
    parsed = morph.parse(word)[0]
    return {
        "pos": EN_RU.get(parsed.tag.POS),
    }
