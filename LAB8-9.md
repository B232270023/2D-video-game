# Лаборатори 8, 9

ZIP-д `sum.js`, `sum.py`, тэдгээрийн тестүүд болон төслийн танилцуулга байсан. Энэ лабораторид `sum.js` функцийг ашигладаг Node.js веб интерфэйс нэмж контейнерт ажиллуулав. `server.js` нь 3000 портод хүсэлт хүлээн авч, `/api/sum?a=12&b=8` хаягаар нийлбэрийг, `/health` хаягаар төлөв ба hostname-ийг буцаана. `public/index.html` нь тоонууд оруулах веб хуудас.

## Лаб 8

Энэ хавтаснаас PowerShell командуудыг ажиллуулна.

```powershell
cd D:\process\2D-video-game
docker --version
docker build --progress=plain -t video-game-labs:1.0 .
docker run -d --name video-game-lab8 -p 127.0.0.1:3000:3000 video-game-labs:1.0
docker logs video-game-lab8
```

Браузерт http://localhost:3000 нээнэ. `12 + 8 = 20` үр дүн болон серверийн hostname харагдана.

`Dockerfile` мөрүүдийн үүрэг

| Мөр | Тайлбар |
| --- | --- |
| `FROM node:24-alpine` | Node.js суусан суурь image авна. |
| `WORKDIR /app` | Container доторх ажлын хавтсыг заана. |
| `COPY package.json package-lock.json ./` | Хамаарлын мэдээллийг эхэлж хуулна. |
| `RUN npm ci --omit=dev` | Lock файлд тулгуурлан production хамаарлуудыг суулгана. Энэ апп Node.js-ийн суурь модулиуд ашигладаг, Jest нь хөгжүүлэлтийн хамаарал. |
| `COPY . .` | Аппын кодыг хуулна. |
| `USER node` | Аппыг node хэрэглэгчээр ажиллуулна. |
| `EXPOSE 3000` | Аппын ашиглах портыг тэмдэглэнэ. |
| `CMD ["node", "server.js"]` | Container эхлэхэд веб серверийг ажиллуулна. |

`.dockerignore` нь зөвхөн веб аппын шаардлагатай файлуудыг build context-д оруулна.

Кэш туршихдаа `public/index.html` доторх тайлбар бичвэрийг өөрчилж, ижил build командыг дахин ажиллуулсан. Package файлын `COPY` болон `npm ci` алхам `CACHED`, эх кодын `COPY . .` алхам `DONE` болсон. `evidence/build-first.txt`, `evidence/build-second.txt` файлуудад бүрэн лог хадгалсан.

Compose ашиглах бол дээрх `docker run` хувилбарын оронд дараахыг ажиллуулна. Энэ удаагийн туршилтад Compose хувилбарыг ашигласан.

```powershell
docker compose up -d
docker compose logs
```

`docker-compose.yml` нь аппыг ажиллуулна. Апп өгөгдлийн сан ашигладаггүй тул нэг сервис агуулна. Дээрх хоёр хувилбар хоёулаа локал 3000 порт ашиглана.

Хүлээлгэж өгөх файлууд

- `Dockerfile`
- `screenshots/lab8-app.png`
- `screenshots/lab8-build-cache.png`

## Лаб 9

```powershell
minikube start -p lab9 --driver=docker
kubectl --context lab9 get nodes
minikube -p lab9 image load video-game-labs:1.0
kubectl --context lab9 apply -f deployment.yaml -f service.yaml
kubectl --context lab9 rollout status deployment/video-game --timeout=180s
kubectl --context lab9 get deployment,service,pods -l app=video-game
minikube -p lab9 service video-game
```

Windows Docker driver ашиглах үед `minikube service` ажиллаж буй терминалыг нээлттэй үлдээнэ.

`deployment.yaml` нь `video-game-labs:1.0` image ашиглаж, `replicas: 3` тохиргоогоор гурван Pod ажиллуулна. Deployment-ийн selector болон Pod-ийн шошго нь `app: video-game`. `/health` readiness шалгалт амжилттай болбол тухайн Pod Service-ийн хүсэлт хүлээж авахад бэлэн болно.

`service.yaml` нь `NodePort` төрлийн Service үүсгэнэ. `app: video-game` шошготой Pod-уудыг сонгож, Service-ийн 3000 портоос Pod-ийн `http` нэртэй 3000 порт руу хүсэлт дамжуулна.

Self-healing турших командууд

```powershell
kubectl --context lab9 get pods -l app=video-game
$pod = kubectl --context lab9 get pods -l app=video-game -o jsonpath='{.items[0].metadata.name}'
kubectl --context lab9 delete pod $pod
kubectl --context lab9 get pods -l app=video-game -w
```

Шинэ нэртэй Pod `1/1 Running` болж, нийт гурван Pod бэлэн болоход Ctrl+C дарж ажиглалтыг зогсооно. Deployment-ийн удирдлагын дор ажиллаж буй ReplicaSet нь хүссэн гурван репликаг нөхөж үүсгэнэ.

Хүлээлгэж өгөх файлууд

- `deployment.yaml`
- `service.yaml`
- `screenshots/lab9-deployment.png`
- `screenshots/lab9-self-healing.png`

Командын гаралтын зургууд нь хадгалсан бодит CLI логийг браузерт үзүүлж авсан screenshot. `evidence` хавтас дахь текст логтой тулган шалгаж болно. Аппын screenshot нь Docker container-оос localhost:3000 дээр нээгдсэн веб хуудас.

