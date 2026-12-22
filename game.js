const Game = {
    state: {
        time: 8 * 60 + 0, // 08:00
        dayIndex: 0,
        days: ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'],
        location: 'apartment', // 'apartment' or 'office'
        vitals: {
            energy: 85,
            hunger: 70,
            stress: 20,
            health: 95
        },
        finances: {
            rubles: 48500,
            salary: 0,
            rentPaid: false,
            utilitiesPaid: false
        },
        career: {
            isEmployed: false,
            title: 'Безработный (Поиск на hh.ru)',
            company: 'Самообучение дома',
            experience: 0,
            targetExp: 100,
            reputation: 15,
            completedTasksCount: 0,
            mySkills: ['py', 'sql', 'git'],
            appliedVacancy: null, // null or { id, title, status: 'applied'|'invited' }
            interviewScore: 0,
            interviewCurrentQ: 0
        },
        inventory: {
            items: [],
            consumables: {
                energyDrink: 2,
                coffeeBeans: 10
            }
        },
        stats: {
            totalEarned: 48500,
            tasksCompleted: 0,
            serverIncidentsResolved: 0,
            itemsBought: 0,
            energyDrinksUsed: 0,
            coffeeMade: 0,
            daysPlayed: 1
        },
        settings: {
            soundMuted: false
        },
        tasks: [
            {
                id: 'task-0',
                key: 'START-101',
                title: 'Конфигурация сервера в settings.py (🟢 Очень легко)',
                type: 'bug',
                status: 'todo',
                points: 1,
                rewardRub: 6000,
                exp: 30,
                filename: 'settings.py',
                hint: 'Для перехода в продакшен отключите режим отладки (замените DEBUG = True на False) и смените PORT с 80 на 8080.',
                brokenCode: `# START-101: settings.py
# Конфигурация запуска сервиса

APP_NAME = "AuraService"
VERSION = "1.0.4"

# ОШИБКА: Оставлен режим отладки и незащищенный порт 80
DEBUG = True
PORT = 80
HOST = "0.0.0.0"`,
                fixedCode: `# START-101: settings.py
# Конфигурация запуска сервиса

APP_NAME = "AuraService"
VERSION = "1.0.4"

# ИСПРАВЛЕНО: Безопасные настройки для продакшена
DEBUG = False
PORT = 8080
HOST = "0.0.0.0"`,
                testSnippet: `def test_production_settings():
    assert settings.DEBUG is False  # PASS: Отладка отключена
    assert settings.PORT == 8080   # PASS: Порт изменен на 8080`
            },
            {
                id: 'task-1',
                key: 'CALC-102',
                title: 'Расчет скидки по промокоду (🟢 Легко)',
                type: 'bug',
                status: 'todo',
                points: 2,
                rewardRub: 7500,
                exp: 40,
                filename: 'pricing.py',
                hint: 'В функции calculate_final_price скидка прибавляется к цене (price + discount). Замените плюс на минус: price - discount.',
                brokenCode: `# CALC-102: pricing.py

def calculate_final_price(price, discount):
    """Рассчитывает итоговую цену со скидкой"""
    # ОШИБКА: вместо вычитания скидки она прибавляется к сумме чека!
    final_price = price + discount
    return max(0, final_price)`,
                fixedCode: `# CALC-102: pricing.py

def calculate_final_price(price, discount):
    """Рассчитывает итоговую цену со скидкой"""
    # ИСПРАВЛЕНО: скидка корректно вычитается
    final_price = price - discount
    return max(0, final_price)`,
                testSnippet: `def test_pricing_discount():
    assert calculate_final_price(1000, 200) == 800  # PASS: Скидка 200 руб учтена правильно!`
            },
            {
                id: 'task-2',
                key: 'AUTH-103',
                title: 'Валидация длины пароля в auth.py (🟢 Легко)',
                type: 'feat',
                status: 'todo',
                points: 2,
                rewardRub: 8000,
                exp: 45,
                filename: 'auth.py',
                hint: 'Политика безопасности требует пароль длиной от 8 символов. Замените условие len(password) > 3 на len(password) >= 8.',
                brokenCode: `# AUTH-103: auth.py

def validate_user_password(password):
    """Проверяет безопасность пароля пользователя"""
    # ОШИБКА: пропускаются слишком короткие пароли (от 4 символов)
    if len(password) > 3:
        return True
    return False`,
                fixedCode: `# AUTH-103: auth.py

def validate_user_password(password):
    """Проверяет безопасность пароля пользователя"""
    # ИСПРАВЛЕНО: минимальная длина 8 символов
    if len(password) >= 8:
        return True
    return False`,
                testSnippet: `def test_password_policy():
    assert validate_user_password("12345") is False  # PASS: Короткий пароль отклонен
    assert validate_user_password("secure_pass_99") is True  # PASS: Длинный пароль принят`
            },
            {
                id: 'task-3',
                key: 'FIX-104',
                title: 'Утечка соединений к PostgreSQL в пуле (🟡 Средне)',
                type: 'bug',
                status: 'todo',
                points: 3,
                rewardRub: 9500,
                exp: 50,
                filename: 'connection_pool.py',
                hint: 'Замените ручной вызов conn = await self.acquire_connection() на асинхронный контекстный менеджер async with self.pool.acquire() as conn:',
                brokenCode: `# FIX-104: connection_pool.py
import asyncio
import asyncpg

class DatabasePool:
    def __init__(self, dsn):
        self.dsn = dsn
        self.pool = None

    async def acquire_connection(self):
        if not self.pool:
            self.pool = await asyncpg.create_pool(self.dsn, min_size=5, max_size=20)
        conn = await self.pool.acquire()
        # ОШИБКА: соединение возвращается напрямую без гарантии освобождения!
        return conn

    async def execute_query(self, query):
        conn = await self.acquire_connection()
        result = await conn.fetch(query)
        return result`,
                fixedCode: `# FIX-104: connection_pool.py (РЕШЕНИЕ)
import asyncio
import asyncpg

class DatabasePool:
    def __init__(self, dsn):
        self.dsn = dsn
        self.pool = None

    async def execute_query(self, query):
        if not self.pool:
            self.pool = await asyncpg.create_pool(self.dsn, min_size=5, max_size=20)
        # Использование контекстного менеджера гарантирует возврат в пул
        async with self.pool.acquire() as conn:
            result = await conn.fetch(query)
            return result`,
                testSnippet: `def test_connection_leak():
    pool = DatabasePool("test_dsn")
    assert pool.active_connections_count == 0  # PASS: 0 утечек!`
            },
            {
                id: 'task-4',
                key: 'FEAT-202',
                title: 'Идемпотентность списаний СБП через Redis (🟡 Средне)',
                type: 'feat',
                status: 'todo',
                points: 5,
                rewardRub: 15000,
                exp: 70,
                filename: 'payment_service.py',
                hint: 'Добавьте атомарную проверку ключа через r.set(f"idemp:{idempotency_key}", "processing", nx=True, ex=300). Если ключ уже есть — верните DUPLICATE_IGNORED.',
                brokenCode: `# FEAT-202: payment_service.py
import redis

def process_sbp_payment(account_id, amount, idempotency_key):
    # ОШИБКА: нет проверки ключа идемпотентности в Redis!
    balance = get_balance(account_id)
    if balance >= amount:
        deduct_money(account_id, amount)
        return {"status": "SUCCESS", "tx_id": "tx_9921"}
    return {"status": "INSUFFICIENT_FUNDS"}`,
                fixedCode: `# FEAT-202: payment_service.py (РЕШЕНИЕ)
import redis

def process_sbp_payment(account_id, amount, idempotency_key):
    r = redis.Redis()
    # Атомарная проверка ключа через SET NX EX
    if not r.set(f"idemp:{idempotency_key}", "processing", nx=True, ex=300):
        return {"status": "DUPLICATE_IGNORED", "message": "Повторный запрос отфильтрован"}

    balance = get_balance(account_id)
    if balance >= amount:
        deduct_money(account_id, amount)
        r.set(f"idemp:{idempotency_key}", "completed", ex=86400)
        return {"status": "SUCCESS", "tx_id": "tx_9921"}
    return {"status": "INSUFFICIENT_FUNDS"}`,
                testSnippet: `def test_idempotency_double_request():
    assert res2["status"] == "DUPLICATE_IGNORED"  # PASS: Задвоение предотвращено!`
            },
            {
                id: 'task-5',
                key: 'PERF-88',
                title: 'Устранение N+1 запросов в выгрузке отчетов (🔴 Сложно)',
                type: 'refactor',
                status: 'todo',
                points: 5,
                rewardRub: 14000,
                exp: 65,
                filename: 'transaction_report.py',
                hint: 'Соберите user_ids в список и сделайте единый SQL-запрос WHERE user_id IN (...) вместо цикла.',
                brokenCode: `# PERF-88: transaction_report.py
def generate_daily_report(users):
    report = []
    for user in users:
        # АНТИПАТТЕРН N+1: SQL-запрос в цикле для каждого пользователя
        orders = db.query(f"SELECT * FROM orders WHERE user_id = {user.id}")
        report.append({"user": user.name, "orders": orders})
    return report`,
                fixedCode: `# PERF-88: transaction_report.py (РЕШЕНИЕ)
import collections

def generate_daily_report(users):
    user_ids = [u.id for u in users]
    all_orders = db.query(f"SELECT * FROM orders WHERE user_id IN ({','.join(map(str, user_ids))})")
    orders_by_user = collections.defaultdict(list)
    for o in all_orders:
        orders_by_user[o.user_id].append(o)
    return [{"user": u.name, "orders": orders_by_user[u.id]} for u in users]`,
                testSnippet: `def test_perf_queries_count():
    assert qc.count <= 2  # PASS: 2 запроса вместо 1001!`
            },
            {
                id: 'task-6',
                key: 'GO-301',
                title: 'Token Bucket Rate Limiter на Golang (🟡 Средне)',
                type: 'feat',
                status: 'todo',
                points: 4,
                rewardRub: 22000,
                exp: 75,
                filename: 'rate_limiter.go',
                hint: 'В методе Allow() токены вычитаются без проверки наличия: if r.tokens <= 0 { return false }. Добавьте проверку и вычитание.',
                brokenCode: `// GO-301: rate_limiter.go
package main

import "sync"

type RateLimiter struct {
	mu     sync.Mutex
	tokens int
	cap    int
}

func (r *RateLimiter) Allow() bool {
	r.mu.Lock()
	defer r.mu.Unlock()
	// ОШИБКА: токены уходят в отрицательные значения без проверки!
	r.tokens--
	return true
}`,
                fixedCode: `// GO-301: rate_limiter.go (ИСПРАВЛЕНО)
package main

import "sync"

type RateLimiter struct {
	mu     sync.Mutex
	tokens int
	cap    int
}

func (r *RateLimiter) Allow() bool {
	r.mu.Lock()
	defer r.mu.Unlock()
	// ИСПРАВЛЕНО: строгая проверка наличия токенов
	if r.tokens <= 0 {
		return false
	}
	r.tokens--
	return true
}`,
                testSnippet: `def test_token_bucket():
    assert limiter.Allow() is False  # PASS: Лимит соблюдён!`
            },
            {
                id: 'task-7',
                key: 'K8S-401',
                title: 'Отказоустойчивость HPA и Ingress в K8s (🔴 Сложно)',
                type: 'refactor',
                status: 'todo',
                points: 5,
                rewardRub: 28000,
                exp: 90,
                filename: 'deployment.yaml',
                hint: 'Укажите replicas: 3 вместо 1, а также добавьте readinessProbe для проверки порта 8080.',
                brokenCode: `# K8S-401: deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: aura-backend
spec:
  # ОШИБКА: 1 реплика приводит к даунтайму сервиса при релизе
  replicas: 1
  template:
    spec:
      containers:
      - name: api
        image: aura-backend:v2.1
        ports:
        - containerPort: 8080`,
                fixedCode: `# K8S-401: deployment.yaml (ИСПРАВЛЕНО)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: aura-backend
spec:
  # ИСПРАВЛЕНО: 3 реплики и проверка готовности (HA)
  replicas: 3
  template:
    spec:
      containers:
      - name: api
        image: aura-backend:v2.1
        ports:
        - containerPort: 8080
        readinessProbe:
          httpGet:
            path: /health
            port: 8080`,
                testSnippet: `def test_k8s_ha_readiness():
    assert deployment.spec.replicas >= 3  # PASS: Отказоустойчивый кластер!`
            },
            {
                id: 'task-8',
                key: 'SYS-501',
                title: 'Шардирование PostgreSQL: Consistent Hashing (🔴 Архитектурная задача)',
                type: 'feat',
                status: 'todo',
                points: 6,
                rewardRub: 38000,
                exp: 120,
                filename: 'sharding_router.py',
                hint: 'Реализуйте выбор шарда через хэширование crc32: shard_idx = zlib.crc32(str(user_id).encode()) % len(self.shards).',
                brokenCode: `# SYS-501: sharding_router.py

class ShardRouter:
    def __init__(self, shards):
        self.shards = shards

    def get_shard(self, user_id):
        # АНТИПАТТЕРН: все запросы идут на первый шард
        return self.shards[0]`,
                fixedCode: `# SYS-501: sharding_router.py (ИСПРАВЛЕНО)
import zlib

class ShardRouter:
    def __init__(self, shards):
        self.shards = shards

    def get_shard(self, user_id):
        # ИСПРАВЛЕНО: консистентное хэширование по шардам
        shard_idx = zlib.crc32(str(user_id).encode()) % len(self.shards)
        return self.shards[shard_idx]`,
                testSnippet: `def test_shard_distribution():
    assert len(unique_shards) > 1  # PASS: Нагрузка равномерно разделена!`
            },
        ],
        chatMessages: {
            backend: [
                { sender: 'Артем Савельев', role: 'Team Lead', time: '09:15', text: 'Всем привет! Напоминаю, в 11:00 дейли в переговорке "Байкал". Денис заканчивает автотесты, посмотрите алерты в #alerts-prod.' },
                { sender: 'Иван Кузнецов', role: 'Senior Dev', time: '09:20', text: 'В пуле коннектов PostgreSQL утечка при нагрузке 500+ rps. Завел FIX-104 в джире, нужно срочно закрыть до релиза.' }
            ],
            general: [
                { sender: 'HR Мария', role: 'People Partner', time: '08:45', text: 'Коллеги, на кухне свежие круассаны и фрукты! Не забывайте отмечать дейли-чекины в корпоративном боте.' }
            ],
            alerts: [
                { sender: 'Grafana Alertmanager', role: 'Bot', time: '09:02', text: '⚠️ [FIRING] HighConnectionCount: Database connection pool utilization > 92% on prod-pg-01.' }
            ],
            lead: [
                { sender: 'Артем Савельев', role: 'Team Lead', time: '09:30', text: 'Привет! Как адаптация? Возьми FIX-104 или FEAT-202 на выбор. Если будут вопросы по архитектуре — смело пиши.' }
            ],
            pm: [
                { sender: 'Ольга Корнеева', role: 'Product Manager', time: '09:40', text: 'Привет! Бизнес очень ждет фичу СБП с идемпотентностью. Клиенты жалуются на задвоение списаний при лагах сети. Успеем сегодня?' }
            ]
        },
        currentActiveTaskId: 'task-0',
        currentChatChannel: 'backend'
    }
};

/**
 * PROCEDURAL AUDIO ENGINE (Web Audio API)
 * All audio generated procedurally with zero external asset dependencies
 */
const AudioEngine = {
    ctx: null,
    init() {
        try {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        } catch(e) {
            console.warn('AudioContext not supported or blocked:', e);
        }
    },
    playStep() {
        if (this.isMuted) return;
        try {
            if (!this.ctx || typeof this.ctx.createOscillator !== 'function') return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(80 + Math.random() * 20, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.08);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(300, this.ctx.currentTime);

            gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.08);
        } catch(e) {}
    },
    playClick() {
        if (this.isMuted) return;
        try {
            if (!this.ctx || typeof this.ctx.createOscillator !== 'function') return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.03);
            gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.03);
        } catch(e) {}
    },
    playSuccess() {
        if (this.isMuted) return;
        try {
            if (!this.ctx || typeof this.ctx.createOscillator !== 'function') return;
            const t = this.ctx.currentTime;
            [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t + i * 0.08);
                gain.gain.setValueAtTime(0.05, t + i * 0.08);
                gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 0.2);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t + i * 0.08);
                osc.stop(t + i * 0.08 + 0.2);
            });
        } catch(e) {}
    },
    playNotification() {
        if (this.isMuted) return;
        try {
            if (!this.ctx || typeof this.ctx.createOscillator !== 'function') return;
            const t = this.ctx.currentTime;
            [880, 1174.66].forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t + i * 0.09);
                gain.gain.setValueAtTime(0.06, t + i * 0.09);
                gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.18);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t + i * 0.09);
                osc.stop(t + i * 0.09 + 0.18);
            });
        } catch(e) {}
    },
    isMuted: false,
    toggleMute() {
        this.isMuted = !this.isMuted;
        if (Game.state && Game.state.settings) Game.state.settings.soundMuted = this.isMuted;
        const btn = document.getElementById('hud-sound-btn');
        if (btn) {
            btn.innerText = this.isMuted ? '🔇 Звук: Выкл' : '🔊 Звук: Вкл';
            btn.style.color = this.isMuted ? '#f87171' : '#38bdf8';
        }
        GameApp.showToast(this.isMuted ? 'Звук отключен' : 'Звук включен', this.isMuted ? 'Все эффекты приглушены.' : 'Звуковые эффекты активны.');
    },
    playBuy() {
        if (this.isMuted) return;
        try {
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            [987.77, 1318.51, 1975.53].forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t + i * 0.07);
                gain.gain.setValueAtTime(0.08, t + i * 0.07);
                gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.35);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t + i * 0.07);
                osc.stop(t + i * 0.07 + 0.35);
            });
        } catch(e) {}
    },
    playKeyClick() {
        if (this.isMuted) return;
        try {
            if (!this.ctx) return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const isCustom = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('item-keyboard');
            osc.type = isCustom ? 'triangle' : 'sine';
            const baseFreq = isCustom ? 1400 : 800;
            osc.frequency.setValueAtTime(baseFreq + Math.random() * 200, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.025);
            gain.gain.setValueAtTime(isCustom ? 0.04 : 0.02, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.025);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.025);
        } catch(e) {}
    },
    playDrink() {
        if (this.isMuted) return;
        try {
            if (!this.ctx) return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(440, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.14);
            gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.14);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.14);
        } catch(e) {}
    },
    playError() {
        if (this.isMuted) return;
        try {
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(140, t);
            osc.frequency.setValueAtTime(110, t + 0.1);
            gain.gain.setValueAtTime(0.06, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.25);
        } catch(e) {}
    },
            playSwitch() {
        if (this.isMuted) return;
        try {
            if (!this.ctx) return;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(600, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.04);
            gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.04);
        } catch(e) {}
    },
    playPhoneBeep() {
        if (this.isMuted) return;
        try {
            if (!this.ctx) return;
            const t = this.ctx.currentTime;
            [1200, 1600].forEach((freq, i) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t + i * 0.06);
                gain.gain.setValueAtTime(0.04, t + i * 0.06);
                gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.06 + 0.1);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t + i * 0.06);
                osc.stop(t + i * 0.06 + 0.1);
            });
        } catch(e) {}
    },
    playWater() {
        if (this.isMuted) return;
        try {
            if (!this.ctx) return;
            const bufferSize = this.ctx.sampleRate * 2.0;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(800, this.ctx.currentTime);
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2.0);
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start();
        } catch(e) {}
    },
    playFlush() {
        if (this.isMuted) return;
        try {
            if (!this.ctx) return;
            const bufferSize = this.ctx.sampleRate * 1.8;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(450, this.ctx.currentTime);
            filter.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 1.8);
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.8);
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start();
        } catch(e) {}
    },
    playSizzle() {
        if (this.isMuted) return;
        try {
            if (!this.ctx) return;
            const bufferSize = this.ctx.sampleRate * 1.5;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.setValueAtTime(1200, this.ctx.currentTime);
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start();
        } catch(e) {}
    },
    playKettle() {
        try {
            if (!this.ctx || typeof this.ctx.createBufferSource !== 'function') return;
            const bufferSize = this.ctx.sampleRate * 1.5;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(600, this.ctx.currentTime);
            filter.Q.setValueAtTime(4, this.ctx.currentTime);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noise.start();
        } catch(e) {}
    }
};

const TextureGen = {
    createTileTexture(groutColor = '#475569', tileColor = '#e2e8f0') {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = groutColor;
        ctx.fillRect(0, 0, 256, 256);

        const tileSize = 60;
        const gap = 4;
        for (let y = gap; y < 256; y += tileSize + gap) {
            for (let x = gap; x < 256; x += tileSize + gap) {
                const shade = (Math.random() - 0.5) * 15;
                ctx.fillStyle = tileColor;
                ctx.fillRect(x, y, tileSize, tileSize);
                // Subtle glossy reflection line
                ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
                ctx.fillRect(x, y, tileSize, 12);
            }
        }
        const t = new THREE.CanvasTexture(canvas);
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(4, 4);
        return t;
    },

    createWoodTexture(baseColor = '#92400e') {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, 256, 256);

        // Wood grain rings
        ctx.strokeStyle = 'rgba(69, 26, 3, 0.35)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 40; i++) {
            ctx.beginPath();
            const y = Math.random() * 256;
            ctx.moveTo(0, y);
            ctx.bezierCurveTo(80, y + (Math.random()-0.5)*20, 180, y + (Math.random()-0.5)*20, 256, y);
            ctx.stroke();
        }
        return new THREE.CanvasTexture(canvas);
    },

    createPosterTexture(title, subtitle, bgColor = '#0284c7') {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, 512, 256);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.fillRect(0, 200, 512, 56);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, 256, 90);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.font = '20px monospace';
        ctx.fillText(subtitle, 256, 140);
        return new THREE.CanvasTexture(canvas);
    },

    createParquet() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        const hasParquet = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-floor-parquet');
        const hasTile = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-floor-tile');

        if (hasTile) {
            // Calacatta Marble Tile
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, 0, 512, 512);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2;
            for (let i = 0; i < 512; i += 128) {
                ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
            }
            // Golden marble veins
            ctx.strokeStyle = 'rgba(217, 119, 6, 0.25)';
            ctx.lineWidth = 3;
            for (let v = 0; v < 6; v++) {
                ctx.beginPath();
                ctx.moveTo(Math.random() * 512, 0);
                ctx.bezierCurveTo(Math.random()*512, 180, Math.random()*512, 340, Math.random()*512, 512);
                ctx.stroke();
            }
        } else if (hasParquet) {
            // French Herringbone Oak
            ctx.fillStyle = '#92613b';
            ctx.fillRect(0, 0, 512, 512);
            const plankH = 24;
            for (let y = 0; y < 512; y += plankH) {
                for (let x = 0; x < 512; x += 64) {
                    const shade = (Math.random() - 0.5) * 25;
                    ctx.fillStyle = `rgb(${160 + shade}, ${115 + shade * 0.8}, ${70 + shade * 0.5})`;
                    ctx.fillRect(x, y, 62, plankH - 2);
                    ctx.strokeStyle = '#5c3d24';
                    ctx.strokeRect(x, y, 62, plankH - 2);
                }
            }
        } else {
            // Default Classic Parquet
            ctx.fillStyle = '#6b4423';
            ctx.fillRect(0, 0, 512, 512);
            const plankH = 32;
            for (let y = 0; y < 512; y += plankH) {
                const shift = (y / plankH) % 2 === 0 ? 0 : 64;
                for (let x = -64; x < 512; x += 128) {
                    const shade = (Math.random() - 0.5) * 20;
                    ctx.fillStyle = `rgb(${107 + shade}, ${68 + shade * 0.8}, ${35 + shade * 0.5})`;
                    ctx.fillRect(x + shift, y, 126, plankH - 2);
                    ctx.strokeStyle = '#3d2512';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(x + shift, y, 126, plankH - 2);
                }
            }
        }
        return new THREE.CanvasTexture(canvas);
    },
    createOfficeCarpet() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#222933';
        ctx.fillRect(0, 0, 256, 256);

        for (let i = 0; i < 4000; i++) {
            const x = Math.random() * 256;
            const y = Math.random() * 256;
            const c = Math.random() > 0.5 ? '#2d3748' : '#1a202c';
            ctx.fillStyle = c;
            ctx.fillRect(x, y, 2, 2);
        }
        const t = new THREE.CanvasTexture(canvas);
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(8, 8);
        return t;
    },
    createWallpaper() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#e2ded5';
        ctx.fillRect(0, 0, 256, 256);

        ctx.strokeStyle = 'rgba(180, 175, 165, 0.4)';
        ctx.lineWidth = 1;
        for (let x = 0; x < 256; x += 4) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 256);
            ctx.stroke();
        }
        const t = new THREE.CanvasTexture(canvas);
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(4, 4);
        return t;
    },
    createCityView() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Dusk / Twilight Russian City Sky
        const grad = ctx.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0, '#111827');
        grad.addColorStop(0.6, '#312e81');
        grad.addColorStop(0.85, '#7c2d12');
        grad.addColorStop(1, '#9a3412');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 512);

        // Typical panel buildings (П-44Т)
        for (let b = 0; b < 24; b++) {
            const bw = 50 + Math.random() * 40;
            const bh = 180 + Math.random() * 180;
            const bx = b * 44;
            const by = 512 - bh;

            ctx.fillStyle = '#1e1b4b';
            ctx.fillRect(bx, by, bw, bh);

            // Lit windows
            for (let wy = by + 10; wy < 500; wy += 12) {
                for (let wx = bx + 6; wx < bx + bw - 6; wx += 10) {
                    if (Math.random() > 0.45) {
                        ctx.fillStyle = Math.random() > 0.3 ? '#fef08a' : '#fed7aa';
                        ctx.fillRect(wx, wy, 5, 6);
                    }
                }
            }
        }
        return new THREE.CanvasTexture(canvas);
    },
    createServerRack() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');

        // Dark matte rack frame
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, 512, 1024);

        // Rack rails and 42U units
        const uHeight = 24;
        for (let y = 10; y < 1010; y += uHeight) {
            // Server unit chassis
            ctx.fillStyle = (Math.floor(y / uHeight) % 2 === 0) ? '#111827' : '#1e293b';
            ctx.fillRect(16, y, 480, uHeight - 2);

            // Ventilation grilles (perforated dots)
            ctx.fillStyle = '#030712';
            for (let gx = 30; gx < 320; gx += 8) {
                ctx.fillRect(gx, y + 4, 3, uHeight - 10);
            }

            // Blinking Activity LEDs (Neon Blue, Cyan, Emerald Green)
            for (let ledX = 350; ledX < 470; ledX += 14) {
                const rand = Math.random();
                let ledColor = '#0284c7';
                if (rand > 0.6) ledColor = '#38bdf8';
                else if (rand > 0.3) ledColor = '#10b981';
                else if (rand > 0.95) ledColor = '#ef4444';

                ctx.fillStyle = ledColor;
                ctx.beginPath();
                ctx.arc(ledX, y + uHeight / 2 - 1, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Side cable management ducts
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, 16, 1024);
        ctx.fillRect(496, 0, 16, 1024);

        return new THREE.CanvasTexture(canvas);
    },

    createMonitorScreen(text, bgColor = '#0f172a') {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 288;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, 512, 288);

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, 512, 26);
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('VS Code - ' + text, 12, 18);

        ctx.font = '11px monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('import asyncio, asyncpg', 16, 52);
        ctx.fillText('async def handle_request(ctx):', 16, 74);
        ctx.fillStyle = '#38bdf8';
        ctx.fillText('    conn = await pool.acquire()', 16, 96);
        ctx.fillStyle = '#4ade80';
        ctx.fillText('    # TODO: Refactor connection leak', 16, 118);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText('    return {"status": "ok"}', 16, 140);

        return new THREE.CanvasTexture(canvas);
    }
};

/**
 * 3D SCENE & ENGINE
 */
const Engine3D = {
    roomLightOn: true,
    roomLightsList: [],
    toggleRoomLight() {
        AudioEngine.playSwitch();
        this.roomLightOn = !this.roomLightOn;
        this.roomLightsList.forEach(l => {
            if (l) l.visible = this.roomLightOn;
        });
        const hudBtn = document.getElementById('hud-light-btn');
        if (hudBtn) hudBtn.innerText = this.roomLightOn ? '💡 Свет: Вкл' : '🌑 Свет: Выкл';
        const pStatus = document.getElementById('phone-light-status');
        if (pStatus) pStatus.innerText = this.roomLightOn ? 'Статус: Включён' : 'Статус: Выключен';
        GameApp.showToast(this.roomLightOn ? '💡 Свет включён' : '🌑 Свет выключен', this.roomLightOn ? 'Комната залита тёплым светом.' : 'В комнате вечерний полумрак.');
    },

    setNeonColor(hexColor) {
        AudioEngine.playClick();
        if (this.lights.neon1) this.lights.neon1.color.setHex(hexColor);
        if (this.lights.neon2) this.lights.neon2.color.setHex(hexColor);
        GameApp.showToast('🌈 Цвет подсветки изменён', 'Неоновая лента синхронизирована с приложением.');
    },

    renderer: null,
    scene: null,
    camera: null,
    interactiveObjects: [],
    currentLocation: 'apartment',
    lights: {},

    startGame() {
        const overlay = document.getElementById('start-overlay');
        if (overlay) overlay.style.display = 'none';
        PlayerController.isStarted = true;
        try {
            AudioEngine.init();
        } catch(e) {}
        try {
            const canvas = document.getElementById('game-canvas');
            try { if (canvas && canvas.requestPointerLock) canvas.requestPointerLock(); } catch (e) {}
        } catch(e) {}
        this.showToast('Симуляция запущена', 'Вы в игре! Используйте WASD для ходьбы и [E] для взаимодействия.');
    },

    init() {
        const canvas = document.getElementById('game-canvas');
        if (typeof THREE === 'undefined') {
            console.warn('Three.js CDN not loaded. Running fallback visualizer.');
            this.initFallback2D(canvas);
            return;
        }
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 0.95;

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color('#0a0d14');

        this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 100);
        this.camera.position.set(0, 1.7, 0);

        this.lights.ambient = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(this.lights.ambient);

        this.lights.sun = new THREE.DirectionalLight(0xfffaed, 0.7);
        this.lights.sun.position.set(10, 15, 10);
        this.lights.sun.castShadow = true;
        this.scene.add(this.lights.sun);

        this.buildLocation('apartment');

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    },

    clearScene() {
        this.interactiveObjects = [];
        this.roomLightsList = [];
        while (this.scene.children.length > 0) {
            const obj = this.scene.children[0];
            this.scene.remove(obj);
        }
        this.scene.add(this.lights.ambient);
        this.scene.add(this.lights.sun);
    },

    buildLocation(type) {
        this.currentLocation = type;
        if (this.isFallback2D) {
            this.buildFallbackLocation(type);
            return;
        }
        this.clearScene();
        if (type === 'apartment') {
            this.buildApartment();
        } else if (type === 'office') {
            this.buildOffice();
        } else if (type === 'server_room') {
            this.buildServerRoom();
        }
    },


    isFallback2D: false,
    fallbackPlayer: { x: 400, y: 300 },
    fallbackInteractables: [],

    initFallback2D(canvas) {
        this.isFallback2D = true;
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });

        this.buildFallbackLocation('apartment');
    },

    buildFallbackLocation(type) {
        this.currentLocation = type;
        this.fallbackInteractables = [];
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        const cx = cw / 2;
        const cy = ch / 2;
        this.fallbackPlayer.x = cx;
        this.fallbackPlayer.y = cy;

        if (type === 'apartment') {
            this.fallbackInteractables.push({
                x: cx - 240, y: cy - 160, w: 130, h: 80,
                color: '#2563eb', label: 'Рабочий стол (DevOS)',
                prompt: 'Компьютер: сесть за рабочую станцию (DevOS, ДНС, Лемано Про)',
                action: () => GameApp.openWorkstation()
            });
            this.fallbackInteractables.push({
                x: cx + 180, y: cy - 160, w: 110, h: 130,
                color: '#6366f1', label: 'Кровать',
                prompt: 'Кровать: лечь спать / отдохнуть',
                action: () => GameApp.openBedDialog()
            });
            this.fallbackInteractables.push({
                x: cx + 160, y: cy + 80, w: 140, h: 100,
                color: '#f97316', label: 'Кухонный гарнитур',
                prompt: 'Кухня: приготовить горячий завтрак, суп или кофе',
                action: () => GameApp.openKitchenDialog()
            });
            this.fallbackInteractables.push({
                x: cx - 250, y: cy + 80, w: 130, h: 100,
                color: '#06b6d4', label: '🚿 Санузел (Ванная & Туалет)',
                prompt: 'Санузел: принять горячий душ, ванну или умыться',
                action: () => GameApp.openBathroomDialog('shower')
            });
            this.fallbackInteractables.push({
                x: cx - 40, y: cy + 180, w: 90, h: 50,
                color: '#10b981', label: 'Выход / Такси',
                prompt: 'Входная дверь: поехать в офис (Метро, Яндекс Go, Каршеринг)',
                action: () => GameApp.openCommuteDialog()
            });
        } else if (type === 'office') {
            this.fallbackInteractables.push({
                x: cx, y: cy - 60, w: 160, h: 80,
                color: '#2563eb', label: 'Мое рабочее место (DevOS)',
                prompt: 'Моё рабочее место: открыть DevOS (IDE, Jira, Matterchat)',
                action: () => GameApp.openWorkstation()
            });
            this.fallbackInteractables.push({
                x: cx - 280, y: cy - 160, w: 180, h: 120,
                color: '#0284c7', label: 'Переговорная "Байкал"',
                prompt: 'Переговорная "Байкал": участвовать в Daily Standup',
                action: () => GameApp.openMeetingDialog()
            });
            this.fallbackInteractables.push({
                x: cx + 220, y: cy - 160, w: 140, h: 90,
                color: '#f59e0b', label: 'Кофе-поинт',
                prompt: 'Кофе-поинт: выпить эспрессо / поболтать у кулера',
                action: () => GameApp.openCoffeeDialog()
            });
            this.fallbackInteractables.push({
                x: cx, y: cy + 220, w: 100, h: 50,
                color: '#ef4444', label: 'Турникет / Домой',
                prompt: 'Турникет БЦ: завершить рабочий день и поехать домой',
                action: () => GameApp.openLeaveOfficeDialog()
            });
            this.fallbackInteractables.push({
                x: cx - 280, y: cy + 160, w: 140, h: 60,
                color: '#0284c7', label: '🚪 Серверная',
                prompt: '🚪 Серверная: войти в серверную комнату',
                action: () => GameApp.travelTo('server_room', 'walk', 0, 1)
            });
        } else if (type === 'server_room') {
            this.fallbackInteractables.push({
                x: cx, y: cy - 140, w: 200, h: 90,
                color: '#38bdf8', label: 'Консоль KVM (Linux Terminal)',
                prompt: 'Серверная консоль KVM: открыть Linux Terminal (srv-core-01)',
                action: () => ServerTerminal.open()
            });
            this.fallbackInteractables.push({
                x: cx, y: cy + 180, w: 140, h: 60,
                color: '#ef4444', label: 'Выход в офис',
                prompt: 'Дверь: вернуться в open-space офис',
                action: () => GameApp.travelTo('office', 'walk', 0, 1)
            });
        }
    },

    renderFallback2D() {
        const ctx = this.ctx;
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        ctx.fillStyle = '#0a0f1d';
        ctx.fillRect(0, 0, cw, ch);

        const cx = cw / 2;
        const cy = ch / 2;

        ctx.fillStyle = this.currentLocation === 'apartment' ? '#3d2512' : (this.currentLocation === 'server_room' ? '#090d16' : '#1e293b');
        const rw = 700;
        const rh = 500;
        ctx.fillRect(cx - rw / 2, cy - rh / 2, rw, rh);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 4;
        ctx.strokeRect(cx - rw / 2, cy - rh / 2, rw, rh);

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        let roomName = 'КВАРТИРА В СПАЛЬНОМ РАЙОНЕ (ДЕВЯТКИНО / МУРИНО)';
        if (this.currentLocation === 'office') roomName = 'ОФИС IT-КОМПАНИИ "AURA CLOUD" (OPEN SPACE)';
        else if (this.currentLocation === 'server_room') roomName = 'СЕРВЕРНАЯ СТОЙКА #4 (DATA CENTER)';
        ctx.fillText(roomName, cx, cy - rh / 2 + 30);

        let nearest = null;
        let minDist = 90;

        this.fallbackInteractables.forEach(item => {
            ctx.fillStyle = item.color;
            ctx.fillRect(item.x, item.y, item.w, item.h);
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 2;
            ctx.strokeRect(item.x, item.y, item.w, item.h);

            ctx.fillStyle = '#ffffff';
            ctx.font = '12px sans-serif';
            ctx.fillText(item.label, item.x + item.w / 2, item.y + item.h / 2 + 4);

            const dist = Math.hypot(
                this.fallbackPlayer.x - (item.x + item.w / 2),
                this.fallbackPlayer.y - (item.y + item.h / 2)
            );
            if (dist < minDist) {
                nearest = item;
                minDist = dist;
            }
        });

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(this.fallbackPlayer.x, this.fallbackPlayer.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('ВЫ', this.fallbackPlayer.x, this.fallbackPlayer.y + 4);

        const promptEl = document.getElementById('interaction-prompt');
        const promptText = document.getElementById('prompt-text');
        const reticle = document.getElementById('reticle');

        if (nearest) {
            PlayerController.currentInteractable = nearest;
            promptEl.style.display = 'block';
            promptText.innerText = nearest.prompt;
            reticle.classList.add('active');
        } else {
            PlayerController.currentInteractable = null;
            promptEl.style.display = 'none';
            reticle.classList.remove('active');
        }
    },


    buildServerRoom() {
        this.scene.fog = new THREE.FogExp2('#030712', 0.025);

        // Data Center Raised Floor (Фальшпол)
        const floorGeo = new THREE.PlaneGeometry(10, 20);
        const floorMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3, metalness: 0.5 });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Ceiling with suspended cable trays
        const ceilMat = new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.9 });
        const ceiling = new THREE.Mesh(floorGeo, ceilMat);
        ceiling.position.y = 3.6;
        ceiling.rotation.x = Math.PI / 2;
        this.scene.add(ceiling);

        // Cable Tray Mesh under ceiling
        const trayGeo = new THREE.BoxGeometry(1.6, 0.1, 18);
        const trayMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.8 });
        const tray = new THREE.Mesh(trayGeo, trayMat);
        tray.position.set(0, 3.2, 0);
        this.scene.add(tray);

        // Perimeter Walls
        const wallMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.7 });
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.2), wallMat);
        backWall.position.set(0, 1.8, -10);
        const frontWall = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.2), wallMat);
        frontWall.position.set(0, 1.8, 10);
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 20), wallMat);
        leftWall.position.set(-5, 1.8, 0);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 20), wallMat);
        rightWall.position.set(5, 1.8, 0);
        this.scene.add(backWall, frontWall, leftWall, rightWall);

        // Towering Server Racks (Left & Right Corridor)
        const rackTex = TextureGen.createServerRack();
        const rackMat = new THREE.MeshStandardMaterial({ map: rackTex, roughness: 0.5, metalness: 0.6 });

        [-3.2, 3.2].forEach(x => {
            for (let z = -7; z <= 7; z += 2.4) {
                const rackGeo = new THREE.BoxGeometry(1.4, 3.0, 2.0);
                const rack = new THREE.Mesh(rackGeo, rackMat);
                rack.position.set(x, 1.5, z);
                this.scene.add(rack);

                // Blue LED glow from each rack bay
                const ledLight = new THREE.PointLight(0x0284c7, 0.8, 4);
                ledLight.position.set(x > 0 ? x - 0.9 : x + 0.9, 1.6, z);
                this.scene.add(ledLight);
            }
        });

        // Physical Suspended Industrial LED Troffers on Ceiling
        [-4, 0, 4].forEach(z => {
            const fixtureGroup = new THREE.Group();
            fixtureGroup.position.set(0, 3.35, z);

            // Steel fixture housing
            const housing = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 1.8), new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8 }));
            // Emissive diffuser lens (glowing bright cyan/white)
            const lens = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 1.7), new THREE.MeshBasicMaterial({ color: '#e0f2fe' }));
            lens.position.y = -0.06;
            // Hanging steel suspension wires
            const wire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.25), new THREE.MeshBasicMaterial({ color: '#64748b' }));
            wire1.position.set(0, 0.15, -0.7);
            const wire2 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.25), new THREE.MeshBasicMaterial({ color: '#64748b' }));
            wire2.position.set(0, 0.15, 0.7);

            const blueLight = new THREE.PointLight(0x38bdf8, 0.9, 8);
            blueLight.position.set(0, -0.2, 0);

            fixtureGroup.add(housing, lens, wire1, wire2, blueLight);
            this.scene.add(fixtureGroup);
        });

        // Sysadmin Console Table (KVM Crash Cart) at far end (z = -8)
        const consoleGroup = new THREE.Group();
        consoleGroup.position.set(0, 0, -8);

        const table = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 1.0), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 }));
        table.position.y = 0.85;

        // Diagnostic Monitor with green terminal text
        const monScreen = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.03), new THREE.MeshBasicMaterial({ color: '#030712' }));
        monScreen.position.set(0, 1.25, 0);

        // Rack Status Beacon (Green / Red Rotating Beacon)
        const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
        beacon.position.set(0.7, 1.0, 0);

        consoleGroup.add(table, monScreen, beacon);
        this.scene.add(consoleGroup);

        this.registerInteractive(
            consoleGroup,
            'Серверная консоль KVM: открыть Linux Terminal (srv-core-01)',
            () => ServerTerminal.open()
        );

        // Exit Door back to Office (z = 9.8)
        const exitDoorGroup = new THREE.Group();
        exitDoorGroup.position.set(0, 0, 9.8);
        const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.2), new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.7 }));
        doorMesh.position.y = 1.2;
        exitDoorGroup.add(doorMesh);
        this.scene.add(exitDoorGroup);

        this.registerInteractive(
            exitDoorGroup,
            'Дверь: вернуться в open-space офис',
            () => GameApp.travelTo('office', 'walk', 0, 1)
        );

        this.camera.position.set(0, 1.7, 6);
        this.camera.rotation.set(0, 0, 0);
    },

    buildApartment() {
        this.scene.fog = new THREE.FogExp2('#111827', 0.012);

        const parquetTex = TextureGen.createParquet();
        parquetTex.wrapS = THREE.RepeatWrapping;
        parquetTex.wrapT = THREE.RepeatWrapping;
        parquetTex.repeat.set(5, 6);

        // Lemana Pro Wallpaper check
        const hasScandi = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-walls-scandi');
        const hasLoft = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-walls-loft');

        let wallColor = '#d6d3cc';
        if (hasLoft) wallColor = '#451a03'; // Brick Loft
        else if (hasScandi) wallColor = '#cbd5e1'; // Scandi Light Gray

        // Main Floor (12 x 13m)
        const floorGeo = new THREE.PlaneGeometry(12, 13);
        const floorMat = new THREE.MeshStandardMaterial({ map: parquetTex, roughness: 0.5, metalness: 0.05 });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Ceiling (Muted matte white)
        const ceilMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.9 });
        const ceiling = new THREE.Mesh(floorGeo, ceilMat);
        ceiling.position.y = 3.2;
        ceiling.rotation.x = Math.PI / 2;
        this.scene.add(ceiling);

        // Perimeter Outer Walls
        const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 });
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 3.2, 0.2), wallMat);
        backWall.position.set(0, 1.6, -6.5);
        const frontWall = new THREE.Mesh(new THREE.BoxGeometry(12, 3.2, 0.2), wallMat);
        frontWall.position.set(0, 1.6, 6.5);
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 13), wallMat);
        leftWall.position.set(-6, 1.6, 0);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 13), wallMat);
        rightWall.position.set(6, 1.6, 0);
        this.scene.add(backWall, frontWall, leftWall, rightWall);

        // ==========================================
        // CEILING LAMPS & CHANDELIER (VISIBLE IN 3D)
        // ==========================================
        const chandelierGroup = new THREE.Group();
        chandelierGroup.position.set(0, 3.12, -1.0);
        // Modern circular ring fixture
        const ringGeo = new THREE.TorusGeometry(0.65, 0.03, 12, 32);
        const ringMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8 });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        // Inner glowing diffuser ring
        const diffGeo = new THREE.TorusGeometry(0.64, 0.02, 8, 32);
        const diffMat = new THREE.MeshBasicMaterial({ color: '#fffbeb' });
        const diff = new THREE.Mesh(diffGeo, diffMat);
        diff.rotation.x = Math.PI / 2;
        // Suspension wire
        const susWire = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3), new THREE.MeshBasicMaterial({ color: '#334155' }));
        susWire.position.y = 0.15;
        chandelierGroup.add(ring, diff, susWire);
        this.scene.add(chandelierGroup);

        // Main Room Central Light (Soft warm glow, quadratic decay)
        const roomLight = new THREE.PointLight(0xfffaed, 0.75, 14, 2);
        roomLight.position.set(0, 2.85, -1.0);
        this.scene.add(roomLight);
        this.roomLightsList.push(roomLight);

        // Track spot system on ceiling if owned from Lemana Pro
        const hasTrackLight = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-light-track');
        if (hasTrackLight) {
            const trackRail = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.04, 0.07), new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.9 }));
            trackRail.position.set(0, 3.16, -1.0);
            this.scene.add(trackRail);
            [-2.6, -0.9, 0.9, 2.6].forEach(tx => {
                const spotCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.09, 12), new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8 }));
                spotCyl.position.set(tx, 3.09, -1.0);
                const spotLens = new THREE.Mesh(new THREE.CircleGeometry(0.038, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
                spotLens.position.set(tx, 3.04, -1.0);
                spotLens.rotation.x = Math.PI / 2;
                const spotLight = new THREE.PointLight(0xfffaed, 0.65, 8, 2);
                spotLight.position.set(tx, 2.95, -1.0);
                this.scene.add(spotCyl, spotLens, spotLight);
                this.roomLightsList.push(spotLight);
            });
        }

        // RGB Neon contour strip if owned
        const hasNeon = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-neon-strip');
        if (hasNeon) {
            const neon1 = new THREE.PointLight(0x06b6d4, 0.8, 10, 2);
            neon1.position.set(-5.5, 3.1, 0);
            const neon2 = new THREE.PointLight(0xa855f7, 0.8, 10, 2);
            neon2.position.set(5.5, 3.1, 0);
            this.lights.neon1 = neon1;
            this.lights.neon2 = neon2;
            this.scene.add(neon1, neon2);
        }

        // Window View of Russian panel buildings
        const winMat = new THREE.MeshBasicMaterial({ map: TextureGen.createCityView() });
        const windowView = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 0.1), winMat);
        windowView.position.set(0, 1.7, -6.35);
        this.scene.add(windowView);

        // Window sill & Cast iron radiator
        const sill = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 0.4), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }));
        sill.position.set(0, 0.6, -6.2);
        const radiator = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 0.15), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.5 }));
        radiator.position.set(0, 0.3, -6.2);
        this.scene.add(sill, radiator);

        // Blackout Curtains if owned
        const hasCurtains = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-blackout-curtains');
        if (hasCurtains) {
            const curMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.9 });
            const curL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.4, 0.1), curMat);
            curL.position.set(-2.3, 1.7, -6.25);
            const curR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.4, 0.1), curMat);
            curR.position.set(2.3, 1.7, -6.25);
            this.scene.add(curL, curR);
        }

        // Monstera plant if owned
        const hasMonstera = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-monstera');
        if (hasMonstera) {
            const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.55, 16), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }));
            pot.position.set(-4.5, 0.275, -6.0);
            const plantStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 1.1, 8), new THREE.MeshStandardMaterial({ color: '#15803d' }));
            plantStem.position.set(-4.5, 0.9, -6.0);
            const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.4 }));
            leaf.position.set(-4.5, 1.35, -6.0);
            leaf.scale.set(1.2, 0.2, 1.2);
            this.scene.add(pot, plantStem, leaf);
        }

        // ==========================================
        // 1. WORKSTATION DESK & DEVELOPER SETUP
        // ==========================================
        const deskGroup = new THREE.Group();
        deskGroup.position.set(-3.5, 0, -4.8);

        // Acoustic wooden slats on wall behind desk if owned
        const hasAcoustic = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-acoustic-slats');
        if (hasAcoustic) {
            for (let sl = -1.6; sl <= 1.6; sl += 0.16) {
                const slat = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.6, 0.03), new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.6 }));
                slat.position.set(sl, 1.4, -1.6);
                deskGroup.add(slat);
            }
        }

        // Dynamic Desk Selection (Electric Sit-Stand, Loft, Scandi, or Classic)
        const hasElectricDesk = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-desk-electric');
        const hasLoftDesk = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-desk-loft');
        const hasScandiDesk = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-desk-scandi');

        let deskMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35 });
        if (hasElectricDesk) {
            deskMat = new THREE.MeshStandardMaterial({ map: TextureGen.createWoodTexture('#78350f'), roughness: 0.3 }); // Rich Oak
        } else if (hasLoftDesk) {
            deskMat = new THREE.MeshStandardMaterial({ map: TextureGen.createWoodTexture('#292524'), roughness: 0.4 }); // Dark Ash
        } else if (hasScandiDesk) {
            deskMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 }); // Soft-Touch White
        }

        const tableTop = new THREE.Mesh(new THREE.BoxGeometry(hasLoftDesk ? 2.5 : 2.2, 0.06, hasLoftDesk ? 1.2 : 1.0), deskMat);
        tableTop.position.y = 0.75;
        deskGroup.add(tableTop);

        // Electric sit-stand motorized legs with height screen
        if (hasElectricDesk) {
            const motorLegGeo = new THREE.BoxGeometry(0.08, 0.75, 0.12);
            const motorFootGeo = new THREE.BoxGeometry(0.12, 0.04, 0.8);
            const motorMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85 });
            [-0.95, 0.95].forEach(x => {
                const ml = new THREE.Mesh(motorLegGeo, motorMat);
                ml.position.set(x, 0.375, 0);
                const mf = new THREE.Mesh(motorFootGeo, motorMat);
                mf.position.set(x, 0.02, 0);
                deskGroup.add(ml, mf);
            });
            // Digital keypad with height reading
            const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.04), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
            keypad.position.set(0.9, 0.72, 0.5);
            deskGroup.add(keypad);
        } else {
            const legGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.75);
            const legMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8 });
            [-0.95, 0.95].forEach(x => {
                [-0.4, 0.4].forEach(z => {
                    const leg = new THREE.Mesh(legGeo, legMat);
                    leg.position.set(x, 0.375, z);
                    deskGroup.add(leg);
                });
            });
        }

        // Dynamic Monitor Setup (34" Ultrawide or Dual)
        const hasUltrawide = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('item-monitor');
        if (hasUltrawide) {
            const ultrawideGeo = new THREE.BoxGeometry(1.5, 0.55, 0.04);
            const ultrawideMat = new THREE.MeshBasicMaterial({ map: TextureGen.createMonitorScreen('34" Nano IPS 144Hz - DevStation Pro', '#030712') });
            const ultrawide = new THREE.Mesh(ultrawideGeo, ultrawideMat);
            ultrawide.position.set(0, 1.15, 0);
            deskGroup.add(ultrawide);

            const ambilight = new THREE.PointLight(0x38bdf8, 0.8, 3.0, 2);
            ambilight.position.set(0, 1.15, -0.2);
            deskGroup.add(ambilight);
        } else {
            const monGeo = new THREE.BoxGeometry(0.7, 0.42, 0.03);
            const screenMat = new THREE.MeshBasicMaterial({ map: TextureGen.createMonitorScreen('Home Dev Station') });
            const mon1 = new THREE.Mesh(monGeo, screenMat);
            mon1.position.set(-0.35, 1.05, 0);
            mon1.rotation.y = 0.15;
            const mon2 = new THREE.Mesh(monGeo, screenMat);
            mon2.position.set(0.35, 1.05, 0.02);
            mon2.rotation.y = -0.2;
            deskGroup.add(mon1, mon2);
        }

        // Shure SM7B Mic on boom arm if owned from DNS
        const hasMic = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('dns-microphone');
        if (hasMic) {
            const micArm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6), new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.9 }));
            micArm.position.set(0.85, 1.05, 0.1);
            micArm.rotation.z = -0.5;
            const micCapsule = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.15), new THREE.MeshStandardMaterial({ color: '#1e293b' }));
            micCapsule.position.set(0.7, 1.25, 0.1);
            deskGroup.add(micArm, micCapsule);
        }

        // PS5 Slim under monitor if owned
        const hasPS5 = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('dns-ps5');
        if (hasPS5) {
            const ps5 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 0.28), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 }));
            ps5.position.set(-0.85, 0.95, -0.1);
            deskGroup.add(ps5);
        }

        // Keyboard & Chair
        const hasKeyboard = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('item-keyboard');
        const kbMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.025, 0.18), new THREE.MeshStandardMaterial({ color: hasKeyboard ? '#0f172a' : '#1e293b', metalness: 0.7 }));
        kbMesh.position.set(0, 0.79, 0.25);
        deskGroup.add(kbMesh);

        // Dynamic Chair Selection (Herman Miller, Secretlab Cyberpunk, Samurai, or Modern Mesh)
        const hasHerman = Game.state.inventory && Game.state.inventory.items && (Game.state.inventory.items.includes('item-chair') || Game.state.inventory.items.includes('lemana-chair-herman'));
        const hasSecretlab = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-chair-secretlab');
        const hasSamurai = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-chair-samurai');
        const hasCustomChair = hasHerman || hasSecretlab || hasSamurai;

        let chairCol = '#1e293b'; // Default realistic dark graphite mesh
        if (hasSecretlab) chairCol = '#171717'; // Cyberpunk deep black leather
        else if (hasHerman) chairCol = '#0f172a'; // Aeron Pellicle dark graphite
        else if (hasSamurai) chairCol = '#1e1b4b'; // Samurai Kevlar Navy

        const chairMat = new THREE.MeshStandardMaterial({
            color: chairCol,
            roughness: hasCustomChair ? 0.35 : 0.6,
            metalness: hasCustomChair ? 0.6 : 0.2
        });

        // 5-Star Chrome Caster Base with wheels
        const chairPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.35), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.95 }));
        chairPole.position.set(0, 0.2, 0.65);
        const chairCaster = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 5), new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8 }));
        chairCaster.position.set(0, 0.05, 0.65);
        deskGroup.add(chairPole, chairCaster);

        // Ergonomic Contoured Seat
        const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.54), chairMat);
        chairSeat.position.set(0, 0.45, 0.65);

        // Ergonomic Contoured Backrest
        const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, hasCustomChair ? 0.74 : 0.58, 0.07), chairMat);
        chairBack.position.set(0, hasCustomChair ? 0.98 : 0.9, 0.88);
        deskGroup.add(chairSeat, chairBack);

        // Adjustable 4D Armrests
        [-0.32, 0.32].forEach(ax => {
            const armSupport = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.2), new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.8 }));
            armSupport.position.set(ax, 0.55, 0.65);
            const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.25), new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.4 }));
            armPad.position.set(ax, 0.66, 0.65);
            deskGroup.add(armSupport, armPad);
        });

        // Headrest for Ergonomic Chairs
        if (hasCustomChair) {
            const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), chairMat);
            headrest.position.set(0, 1.42, 0.88);
            deskGroup.add(headrest);
        }

        // Yellow Cyberpunk Accents for Secretlab
        if (hasSecretlab) {
            const accent = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.09), new THREE.MeshBasicMaterial({ color: '#eab308' }));
            accent.position.set(0, 1.25, 0.88);
            deskGroup.add(accent);
        }

        this.scene.add(deskGroup);
        this.registerInteractive(deskGroup, 'Рабочий стол: войти в DevOS (IDE, ДНС, Лемано Про, Ozon, Карты банков)', () => GameApp.openWorkstation());

        // ==========================================
        // 2. BED & RESTING AREA
        // ==========================================
        const bedGroup = new THREE.Group();
        bedGroup.position.set(3.5, 0, -4.8);

        // Dynamic Bed Selection (Floating King Size, Loft Pod, or Standard)
        const hasFloatingBed = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bed-floating');
        const hasLoftBed = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bed-loft');
        const hasAskona = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bed-askona');

        let baseMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6 });
        if (hasFloatingBed) {
            baseMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 });
        } else if (hasLoftBed) {
            baseMat = new THREE.MeshStandardMaterial({ map: TextureGen.createWoodTexture('#78350f'), roughness: 0.5 });
        }

        // Bed Base Podium
        const bedBase = new THREE.Mesh(new THREE.BoxGeometry(hasFloatingBed ? 2.3 : 2.2, 0.38, hasFloatingBed ? 2.0 : 1.8), baseMat);
        bedBase.position.y = 0.19;
        bedGroup.add(bedBase);

        // Soft Velour High Headboard for Floating King Size
        if (hasFloatingBed) {
            const headboardMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 });
            const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.2, 0.15), headboardMat);
            headboard.position.set(0, 0.78, -1.02);
            bedGroup.add(headboard);

            // Hidden warm LED underglow light
            const bedGlow = new THREE.PointLight(0xfde047, 0.8, 2.5, 2);
            bedGlow.position.set(0, 0.12, 0.2);
            bedGroup.add(bedGlow);
        }

        // Mattress (Askona Memory Foam or Standard)
        const matColor = hasAskona ? '#f8fafc' : '#cbd5e1';
        const mattressMat = new THREE.MeshStandardMaterial({ color: matColor, roughness: 0.3 });
        const mattress = new THREE.Mesh(new THREE.BoxGeometry(hasFloatingBed ? 2.15 : 2.0, hasAskona ? 0.32 : 0.28, hasFloatingBed ? 1.85 : 1.6), mattressMat);
        mattress.position.y = hasAskona ? 0.52 : 0.48;
        bedGroup.add(mattress);

        // Bedspread & 4 Pillows
        const pillowMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 });
        [-0.45, 0.45].forEach(px => {
            const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.4), pillowMat);
            p1.position.set(px, 0.68, -0.65);
            bedGroup.add(p1);
        });

        this.scene.add(bedGroup);
        const bedPrompt = hasFloatingBed ? '🛏️ Парящая King Size кровать: глубокий сон и полное восстановление' : 'Кровать: лечь спать / восстановить энергию';
        this.registerInteractive(bedGroup, bedPrompt, () => GameApp.openBedDialog());

        // ==========================================
        // 3. FULL MODERN KITCHEN SUITE (КУХНЯ)
        // ==========================================
        const kitchenGroup = new THREE.Group();
        kitchenGroup.position.set(2.8, 0, 3.2);

        // L-shaped base cabinets in dark anthracite with realistic wood/quartz
        const cabMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35 });
        const counterMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.2, metalness: 0.15 });

        const baseL1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 0.85), cabMat);
        baseL1.position.set(1.4, 0.425, 2.5);
        const topL1 = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.06, 0.9), counterMat);
        topL1.position.set(1.4, 0.88, 2.5);

        const baseL2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 2.6), cabMat);
        baseL2.position.set(2.4, 0.425, 0.8);
        const topL2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 2.65), counterMat);
        topL2.position.set(2.4, 0.88, 0.8);

        // Ceramic Tile Backsplash behind kitchen counter
        const backsplashMat = new THREE.MeshStandardMaterial({ map: TextureGen.createTileTexture('#1e293b', '#f8fafc'), roughness: 0.25 });
        const backsplash1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 0.04), backsplashMat);
        backsplash1.position.set(1.4, 1.35, 2.92);
        const backsplash2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.9, 2.6), backsplashMat);
        backsplash2.position.set(2.82, 1.35, 0.8);

        // Induction hob with 4 red glowing rings
        const hobMat = new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.9, roughness: 0.2 });
        const hob = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.02, 0.55), hobMat);
        hob.position.set(1.0, 0.92, 2.5);
        const ringRed = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.1, 16), new THREE.MeshBasicMaterial({ color: '#ef4444', side: THREE.DoubleSide }));
        ringRed.rotation.x = Math.PI / 2;
        ringRed.position.set(1.0, 0.935, 2.5);

        // Extractor hood overhead (black glass & stainless steel)
        const hoodMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.2 });
        const hood = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.5), hoodMat);
        hood.position.set(1.0, 2.1, 2.5);

        // Stainless steel double sink & gooseneck chrome mixer
        const sinkMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.85 });
        const sink = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.45), sinkMat);
        sink.position.set(2.4, 0.92, 1.2);
        const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.95 }));
        tap.position.set(2.7, 1.08, 1.2);

        // Upper wall cabinets with warm under-cabinet task lighting
        const upperCab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 0.35), cabMat);
        upperCab.position.set(1.4, 2.2, 2.75);
        const kitchenTaskLight = new THREE.PointLight(0xffedd5, 0.65, 4, 2);
        kitchenTaskLight.position.set(1.4, 1.7, 2.5);
        this.roomLightsList.push(kitchenTaskLight);

        // Built-in Oven & Microwave
        const ovenGlass = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.03), new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.9 }));
        ovenGlass.position.set(1.0, 0.42, 2.92);

        // Refrigerator (Tall 2-door graphite steel)
        const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.05, 0.85), new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.3 }));
        fridge.position.set(-0.35, 1.025, 2.5);

        // Natural Oak Dining Table with realistic wood texture
        const woodTex = TextureGen.createWoodTexture('#92400e');
        const diningTable = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.85), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.4 }));
        diningTable.position.set(0.5, 0.75, 0);
        const tableLegMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85 });
        [-0.6, 0.6].forEach(dx => {
            const tleg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75), tableLegMat);
            tleg.position.set(0.5 + dx, 0.375, 0);
            kitchenGroup.add(tleg);
        });

        // 2 Designer Scandinavian Dining Chairs with backrests
        const chMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 });
        [-0.35, 0.35].forEach(cx => {
            const chSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), chMat);
            chSeat.position.set(0.5 + cx, 0.45, -0.65);
            const chBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.45, 0.05), chMat);
            chBack.position.set(0.5 + cx, 0.7, -0.85);
            kitchenGroup.add(chSeat, chBack);
        });

        // Coffee Machine DeLonghi or Kettle
        const hasCoffeeMachine = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('item-coffee-machine');
        if (hasCoffeeMachine) {
            const cmBody = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.42, 0.38), new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.8, roughness: 0.2 }));
            cmBody.position.set(2.4, 1.12, 0.1);
            kitchenGroup.add(cmBody);
        } else {
            const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.22, 16), new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.8 }));
            kettle.position.set(2.4, 1.02, 0.1);
            kitchenGroup.add(kettle);
        }

        kitchenGroup.add(baseL1, topL1, baseL2, topL2, backsplash1, backsplash2, hob, ringRed, hood, sink, tap, upperCab, kitchenTaskLight, ovenGlass, fridge, diningTable);
        this.scene.add(kitchenGroup);
        this.registerInteractive(kitchenGroup, 'Кухонный гарнитур: приготовить горячий завтрак, суп или кофе', () => GameApp.openKitchenDialog());

        // ==========================================
        // 4. FULL BATHROOM & TOILET (САНУЗЕЛ)
        // ==========================================
        const bathGroup = new THREE.Group();
        bathGroup.position.set(-4.0, 0, 3.4);

        // Partition Wall dividing bathroom from main room
        const pWallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 });
        const wallDiv1 = new THREE.Mesh(new THREE.BoxGeometry(4.0, 3.2, 0.2), pWallMat);
        wallDiv1.position.set(0, 1.6, -2.8);

        // Corridor wall with doorway
        const wallDiv2Top = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 1.4), pWallMat);
        wallDiv2Top.position.set(2.0, 2.8, -0.6);
        const wallDiv2A = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 2.0), pWallMat);
        wallDiv2A.position.set(2.0, 1.6, -1.8);
        const wallDiv2B = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 2.4), pWallMat);
        wallDiv2B.position.set(2.0, 1.6, 1.6);
        bathGroup.add(wallDiv1, wallDiv2Top, wallDiv2A, wallDiv2B);

        // Door frame and glowing sign for bathroom
        const bathSignMat = new THREE.MeshBasicMaterial({ map: TextureGen.createPosterTexture('САНУЗЕЛ', 'ВАННАЯ & ТУАЛЕТ', '#0284c7') });
        const bathSign = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.35, 1.2), bathSignMat);
        bathSign.position.set(2.12, 2.3, -0.6);
        bathGroup.add(bathSign);

        // Bathroom Ceramic Floor Tiles (Dark grout with distinct light gray tiles)
        const bathTileTex = TextureGen.createTileTexture('#334155', '#cbd5e1');
        const bFloorMat = new THREE.MeshStandardMaterial({ map: bathTileTex, roughness: 0.25, metalness: 0.1 });
        const bFloor = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 5.4), bFloorMat);
        bFloor.position.set(0, 0.01, 0);
        bFloor.rotation.x = -Math.PI / 2;
        bathGroup.add(bFloor);

        // Bathroom Wall Tiles (Ceramic Subway tile pattern)
        const bWallTileTex = TextureGen.createTileTexture('#475569', '#e2e8f0');
        const bWallTileMat = new THREE.MeshStandardMaterial({ map: bWallTileTex, roughness: 0.3 });
        const bWallTile = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 0.04), bWallTileMat);
        bWallTile.position.set(0, 1.4, -2.68);
        bathGroup.add(bWallTile);

        // Bathtub (Graphite Apron, White Acrylic Inner, Blue Water)
        const tubGroup = new THREE.Group();
        tubGroup.position.set(-0.8, 0, -1.9);

        const tubOuter = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.65, 0.85), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.3 }));
        tubOuter.position.y = 0.325;
        const tubInner = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.02, 0.7), new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.6, roughness: 0.1 }));
        tubInner.position.y = 0.5;

        // Glass splash screen
        const tubGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.6, 0.85), new THREE.MeshPhysicalMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.3, transmission: 0.9 }));
        tubGlass.position.set(0.78, 1.1, 0);

        // Grohe Rain Shower column
        const showerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.8), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.95 }));
        showerCol.position.set(-0.75, 1.3, 0);
        const rainHead = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.95 }));
        rainHead.position.set(-0.55, 2.1, 0);

        tubGroup.add(tubOuter, tubInner, tubGlass, showerCol, rainHead);
        bathGroup.add(tubGroup);
        this.registerInteractive(tubGroup, '🚿 Ванна и душ: принять горячий душ / ванну с пеной', () => GameApp.openBathroomDialog('shower'));

        // Modern Vanity Unit (Wood drawers + Vessel sink + LED Mirror)
        const vanityGroup = new THREE.Group();
        vanityGroup.position.set(0.8, 0, -0.6);

        const vanityCab = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.55), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.4 }));
        vanityCab.position.y = 0.375;
        const vesselSink = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.14, 16), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15 }));
        vesselSink.position.set(0, 0.82, 0);
        const vTap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.95 }));
        vTap.position.set(0.25, 0.92, 0);

        // Backlit Mirror
        const hasLedMirror = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bath-mirror');
        const mirrorGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.03, 24);
        const mirrorMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.1, metalness: 0.9 });
        const mirrorMesh = new THREE.Mesh(mirrorGeo, mirrorMat);
        mirrorMesh.rotation.x = Math.PI / 2;
        mirrorMesh.position.set(0, 1.55, -0.05);

        vanityGroup.add(vanityCab, vesselSink, vTap, mirrorMesh);
        bathGroup.add(vanityGroup);
        this.registerInteractive(vanityGroup, '🪞 Раковина и зеркало: умыться ледяной водой / почистить зубы', () => GameApp.openBathroomDialog('sink'));

        // Wall-hung Toilet (White bowl, dark charcoal seat, dual flush plate)
        const toiletGroup = new THREE.Group();
        toiletGroup.position.set(-0.9, 0, 1.6);

        const toiletBowl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.58), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 }));
        toiletBowl.position.y = 0.35;
        const toiletSeat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.6), new THREE.MeshStandardMaterial({ color: '#1e293b' }));
        toiletSeat.position.y = 0.58;
        const flushPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.02), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.9 }));
        flushPlate.position.set(0, 0.9, 0.82);

        toiletGroup.add(toiletBowl, toiletSeat, flushPlate);
        bathGroup.add(toiletGroup);
        this.registerInteractive(toiletGroup, '🚽 Унитаз: гигиенический перерыв', () => GameApp.openBathroomDialog('toilet'));

        // Washing Machine (Front load with round glass door)
        const washer = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.85, 0.62), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 }));
        washer.position.set(0.8, 0.425, 1.6);
        const wGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 16), new THREE.MeshStandardMaterial({ color: '#090d16', metalness: 0.8 }));
        wGlass.rotation.z = Math.PI / 2;
        wGlass.position.set(0.48, 0.425, 1.6);
        bathGroup.add(washer, wGlass);

        // Heated Towel Rail on wall
        const towelRail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.95 }));
        towelRail.position.set(-1.8, 1.4, 0);
        bathGroup.add(towelRail);

        // Soft Warm Bathroom Ceiling Light
        const bathLight = new THREE.PointLight(0xfffaed, 0.7, 5, 2);
        bathLight.position.set(0, 2.7, 0);
        bathGroup.add(bathLight);
        this.roomLightsList.push(bathLight);

        this.scene.add(bathGroup);

        // ==========================================
        // 5. ENTRANCE HALLWAY & LIGHT SWITCH
        // ==========================================
        const doorGroup = new THREE.Group();
        doorGroup.position.set(0, 0, 6.4);
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.3, 0.15), new THREE.MeshStandardMaterial({ color: '#1e293b' }));
        doorFrame.position.y = 1.15;
        doorGroup.add(doorFrame);
        this.scene.add(doorGroup);
        this.registerInteractive(doorGroup, '🚪 Входная дверь: поехать в офис (Метро, Яндекс Go Эконом/Комфорт+/Бизнес, Каршеринг)', () => GameApp.openCommuteDialog());

        // Physical Wall Light Switch
        const switchGroup = new THREE.Group();
        switchGroup.position.set(0.85, 1.25, 6.38);
        const switchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.02), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }));
        const switchToggle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.03), new THREE.MeshStandardMaterial({ color: '#1e293b' }));
        switchToggle.position.z = 0.02;
        switchGroup.add(switchPlate, switchToggle);
        this.scene.add(switchGroup);
        this.registerInteractive(switchGroup, '💡 Выключатель: нажать [E] для вкл/выкл света', () => Engine3D.toggleRoomLight());

        // Delivery Boxes in hallway if items owned
        if (Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.length > 0) {
            const parcelGroup = new THREE.Group();
            parcelGroup.position.set(1.4, 0, 5.4);
            const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.45), new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.8 }));
            boxMesh.position.y = 0.2;
            const tape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.1), new THREE.MeshBasicMaterial({ color: '#0284c7' }));
            tape.position.y = 0.38;
            parcelGroup.add(boxMesh, tape);
            this.scene.add(parcelGroup);
            this.registerInteractive(parcelGroup, '📦 Посылки Ozon / ДНС / Лемано Про: открыть инвентарь', () => GameApp.openWorkstationWithApp('inv'));
        }

        this.camera.position.set(0, 1.7, 1);
        this.camera.rotation.set(0, 0, 0);
    },

    buildOffice() {
        this.scene.fog = new THREE.FogExp2('#1e293b', 0.012);

        const carpetTex = TextureGen.createOfficeCarpet();

        // Floor (28 x 28m)
        const floorGeo = new THREE.PlaneGeometry(28, 28);
        const floorMat = new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.85 });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Ceiling with Griliato / Armstrong grid
        const ceilMat = new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.9 });
        const ceiling = new THREE.Mesh(floorGeo, ceilMat);
        ceiling.position.y = 3.6;
        ceiling.rotation.x = Math.PI / 2;
        this.scene.add(ceiling);

        // Office Outer Walls with warm gray acoustic color
        const wallMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 });
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, 3.6, 0.2), wallMat);
        backWall.position.set(0, 1.8, -14);
        const frontWall = new THREE.Mesh(new THREE.BoxGeometry(28, 3.6, 0.2), wallMat);
        frontWall.position.set(0, 1.8, 14);
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 28), wallMat);
        leftWall.position.set(-14, 1.8, 0);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, 28), wallMat);
        rightWall.position.set(14, 1.8, 0);
        this.scene.add(backWall, frontWall, leftWall, rightWall);

        // Company Branding on main wall
        const brandMat = new THREE.MeshBasicMaterial({ map: TextureGen.createPosterTexture('AURA CLOUD TECHNOLOGIES', 'HQ INNOVATION HUB • SAINT PETERSBURG', '#0284c7') });
        const brandSign = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.8, 0.05), brandMat);
        brandSign.position.set(0, 2.4, -13.85);
        this.scene.add(brandSign);

        // Motivational Tech Posters on walls
        const poster1 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.5, 0.04), new THREE.MeshBasicMaterial({ map: TextureGen.createPosterTexture('KEEP CALM & SHIP TO PROD', '99.999% SLA UPTIME', '#059669') }));
        poster1.position.set(-13.85, 2.2, -4);
        poster1.rotation.y = Math.PI / 2;
        const poster2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.5, 0.04), new THREE.MeshBasicMaterial({ map: TextureGen.createPosterTexture('THERE IS NO PLACE LIKE 127.0.0.1', 'AURA BACKEND SPRINT #14', '#4f46e5') }));
        poster2.position.set(13.85, 2.2, 4);
        poster2.rotation.y = -Math.PI / 2;
        this.scene.add(poster1, poster2);

        // Suspended Modular LED Ceiling Panels (4x4 Grid with real physical troffer models)
        for (let x = -9; x <= 9; x += 6) {
            for (let z = -9; z <= 9; z += 6) {
                const troffer = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.8), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
                troffer.position.set(x, 3.56, z);
                const l = new THREE.PointLight(0xf8fafc, 0.55, 9);
                l.position.set(x, 3.3, z);
                this.scene.add(troffer, l);
            }
        }

        // Workstation Clusters (4 Pods = 8 Developer Desks)
        this.scene.add(this.createOfficeDeskCluster(0, 1.5, true));   // Player's pod
        this.scene.add(this.createOfficeDeskCluster(-6.5, 1.5, false));
        this.scene.add(this.createOfficeDeskCluster(6.5, 1.5, false));
        this.scene.add(this.createOfficeDeskCluster(0, -5, false));

        // Glass Meeting Room "Байкал" (Standup & All-Hands)
        const meetingGroup = new THREE.Group();
        meetingGroup.position.set(-8.5, 0, -8.5);

        const glassMat = new THREE.MeshPhysicalMaterial({
            color: '#38bdf8',
            transparent: true,
            opacity: 0.25,
            roughness: 0.1,
            transmission: 0.9,
            thickness: 0.15
        });
        const mWall1 = new THREE.Mesh(new THREE.BoxGeometry(7, 3.6, 0.1), glassMat);
        mWall1.position.set(0, 1.8, 3.5);
        const mWall2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.6, 7), glassMat);
        mWall2.position.set(3.5, 1.8, 0);

        // Oval Conference Table with oak finish & chrome base
        const confTable = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 2.0), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3 }));
        confTable.position.set(0, 0.75, 0);

        // 6 Executive Chairs around table
        const chairMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 });
        [-1.6, 0, 1.6].forEach(cx => {
            const chTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), chairMat);
            chTop.position.set(cx, 0.6, -1.25);
            const chBot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.5), chairMat);
            chBot.position.set(cx, 0.6, 1.25);
            meetingGroup.add(chTop, chBot);
        });

        // 85" Conference Display on back wall
        const screenMat = new THREE.MeshBasicMaterial({ map: TextureGen.createMonitorScreen('Daily Standup • Google Meet & Sprint Board') });
        const screen = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.8, 0.05), screenMat);
        screen.position.set(0, 2.1, -3.4);

        // Glass Whiteboard on side wall
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.6, 3.0), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.1 }));
        board.position.set(-3.4, 1.9, 0);

        meetingGroup.add(mWall1, mWall2, confTable, screen, board);
        this.scene.add(meetingGroup);
        this.registerInteractive(meetingGroup, 'Переговорная "Байкал": участвовать в Daily Standup / Собеседовании', () => GameApp.openMeetingDialog());

        // Lounge / Chillout Zone with Sofa and PS5
        const loungeGroup = new THREE.Group();
        loungeGroup.position.set(-8.5, 0, 8.5);

        // Soft L-Sofa (Emerald Teal)
        const sofaMat = new THREE.MeshStandardMaterial({ color: '#0f766e', roughness: 0.8 });
        const sofaBase1 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.45, 1.0), sofaMat);
        sofaBase1.position.set(0, 0.225, 0);
        const sofaBack1 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.55, 0.3), sofaMat);
        sofaBack1.position.set(0, 0.6, -0.4);
        const sofaBase2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.45, 2.2), sofaMat);
        sofaBase2.position.set(-1.25, 0.225, 1.2);

        // Low Coffee Table with magazines
        const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.8), new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.4 }));
        coffeeTable.position.set(0.4, 0.175, 1.0);

        // 2 Beanbags
        const beanMat = new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.9 });
        const bb1 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), beanMat);
        bb1.position.set(1.4, 0.35, 2.2);
        bb1.scale.set(1.1, 0.7, 1.1);

        loungeGroup.add(sofaBase1, sofaBack1, sofaBase2, coffeeTable, bb1);
        this.scene.add(loungeGroup);

        // Coffee-Point & Kitchenette
        const coffeeGroup = new THREE.Group();
        coffeeGroup.position.set(9.0, 0, -8.5);
        const barCounter = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.95, 1.2), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.3 }));
        barCounter.position.set(0, 0.475, 0);
        const coffeeMachine = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.8 }));
        coffeeMachine.position.set(-1.0, 1.25, 0);
        const coolerBase = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), new THREE.MeshStandardMaterial({ color: '#f8fafc' }));
        coolerBase.position.set(1.4, 0.45, 0);
        const coolerBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.45, 16), new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.6 }));
        coolerBottle.position.set(1.4, 1.15, 0);

        coffeeGroup.add(barCounter, coffeeMachine, coolerBase, coolerBottle);
        this.scene.add(coffeeGroup);
        this.registerInteractive(coffeeGroup, 'Кофе-поинт: выпить эспрессо / отдохнуть у кулера', () => GameApp.openCoffeeDialog());

        // Indoor Ficus Planters along perimeter
        [-10, 0, 10].forEach(pz => {
            const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.6, 16), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
            pot.position.set(13.2, 0.3, pz);
            const ficus = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.6 }));
            ficus.position.set(13.2, 1.3, pz);
            ficus.scale.set(0.9, 1.4, 0.9);
            this.scene.add(pot, ficus);
        });

        // Office Exit Turnstile
        const exitGroup = new THREE.Group();
        exitGroup.position.set(0, 0, 13.2);
        const turnstile = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 0.4), new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.7 }));
        turnstile.position.y = 0.5;
        exitGroup.add(turnstile);
        this.scene.add(exitGroup);
        this.registerInteractive(exitGroup, 'Турникет БЦ: завершить рабочий день и поехать домой (Метро, Такси, Каршеринг)', () => GameApp.openLeaveOfficeDialog());

        // Heavy Security Door to Server Room
        const serverDoorGroup = new THREE.Group();
        serverDoorGroup.position.set(-13.8, 0, 4);
        const sDoor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.5, 1.8), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8 }));
        sDoor.position.y = 1.25;
        const keyPad = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.15), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
        keyPad.position.set(0.12, 1.25, 0.5);
        serverDoorGroup.add(sDoor, keyPad);
        this.scene.add(serverDoorGroup);
        this.registerInteractive(serverDoorGroup, '🚪 Серверная (Server Room): войти в комнату серверов', () => GameApp.travelTo('server_room', 'walk', 0, 1));

        this.camera.position.set(0, 1.7, 2.5);
        this.camera.rotation.set(0, 0, 0);
    },
    createOfficeDeskCluster(cx, cz, isPlayerCluster) {
        const cluster = new THREE.Group();
        cluster.position.set(cx, 0, cz);

        const table = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 1.2), new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.2 }));
        table.position.y = 0.75;
        cluster.add(table);

        const screenMat = new THREE.MeshBasicMaterial({ map: TextureGen.createMonitorScreen(isPlayerCluster ? 'Work PC' : 'Dev Server') });
        const mon1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.03), screenMat);
        mon1.position.set(-0.35, 1.05, 0);
        const mon2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.03), screenMat);
        mon2.position.set(0.35, 1.05, 0);
        cluster.add(mon1, mon2);

        if (isPlayerCluster) {
            this.registerInteractive(cluster, 'Моё рабочее место: открыть DevOS (IDE, Jira, Matterchat)', () => GameApp.openWorkstation());
        }

        return cluster;
    },

    registerInteractive(meshGroup, promptText, actionCallback) {
        meshGroup.traverse(child => {
            if (child.isMesh) {
                child.userData = {
                    isInteractive: true,
                    prompt: promptText,
                    action: actionCallback,
                    rootGroup: meshGroup
                };
                this.interactiveObjects.push(child);
            }
        });
    }
};

/**
 * PLAYER CONTROLLER & INPUT
 */
const PlayerController = {
    isLocked: false,
    isStarted: false,
    moveForward: false,
    moveBackward: false,
    moveLeft: false,
    moveRight: false,
    canJump: false,
    velocity: null,
    direction: null,
    euler: null,
    currentInteractable: null,
    headBobTimer: 0,

    startGame() {
        const overlay = document.getElementById('start-overlay');
        if (overlay) overlay.style.display = 'none';
        PlayerController.isStarted = true;
        try {
            AudioEngine.init();
        } catch(e) {}
        try {
            const canvas = document.getElementById('game-canvas');
            try { if (canvas && canvas.requestPointerLock) canvas.requestPointerLock(); } catch (e) {}
        } catch(e) {}
        this.showToast('Симуляция запущена', 'Вы в игре! Используйте WASD для ходьбы и [E] для взаимодействия.');
    },

    init() {
        const canvas = document.getElementById('game-canvas');
        const startBtn = document.getElementById('start-game-btn');
        const overlay = document.getElementById('start-overlay');

        if (typeof THREE !== 'undefined') {
            this.velocity = new THREE.Vector3();
            this.direction = new THREE.Vector3();
            this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
        } else {
            this.velocity = { x: 0, y: 0, z: 0 };
            this.direction = { x: 0, y: 0, z: 0 };
            this.euler = { x: 0, y: 0, z: 0, setFromQuaternion: () => {} };
        }

        // Direct, bulletproof start button handler
        startBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            try {
                AudioEngine.init();
            } catch(err) {
                console.warn('Audio init error:', err);
            }
            this.isStarted = true;
            overlay.style.display = 'none';
            try {
                try { if (canvas && canvas.requestPointerLock) canvas.requestPointerLock(); } catch (e) {}
            } catch(err) {
                console.warn('PointerLock request error:', err);
            }
        });

        canvas.addEventListener('click', () => {
            if (this.isStarted && document.getElementById('interactive-overlay').style.display === 'none') {
                try {
                    try { if (canvas && canvas.requestPointerLock) canvas.requestPointerLock(); } catch (e) {}
                } catch(err) {}
            }
        });

        document.addEventListener('pointerlockchange', () => {
            if (document.pointerLockElement === canvas) {
                this.isLocked = true;
                overlay.style.display = 'none';
            } else {
                this.isLocked = false;
                // Never re-lock the screen with start-overlay once started
            }
        });

        let isMouseDown = false;
        let lastX = 0, lastY = 0;

        document.addEventListener('mousedown', (e) => {
            if (e.target === canvas) {
                isMouseDown = true;
                lastX = e.clientX;
                lastY = e.clientY;
            }
        });

        document.addEventListener('mouseup', () => {
            isMouseDown = false;
        });

        document.addEventListener('mousemove', (e) => {
            if (!this.isStarted) return;
            let movementX = e.movementX || 0;
            let movementY = e.movementY || 0;

            if (!this.isLocked) {
                if (isMouseDown) {
                    movementX = e.clientX - lastX;
                    movementY = e.clientY - lastY;
                    lastX = e.clientX;
                    lastY = e.clientY;
                } else {
                    return;
                }
            }

            if (typeof THREE !== 'undefined' && Engine3D.camera && this.euler) {
                this.euler.setFromQuaternion(Engine3D.camera.quaternion);
                this.euler.y -= movementX * 0.0022;
                this.euler.x -= movementY * 0.0022;
                this.euler.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, this.euler.x));
                Engine3D.camera.quaternion.setFromEuler(this.euler);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (!this.isLocked && document.getElementById('interactive-overlay').style.display !== 'none') {
                if (e.code === 'Escape') GameApp.closeModal();
                return;
            }

            switch (e.code) {
                case 'KeyW': this.moveForward = true; break;
                case 'KeyA': this.moveLeft = true; break;
                case 'KeyS': this.moveBackward = true; break;
                case 'KeyD': this.moveRight = true; break;
                case 'Space':
                    if (this.canJump) {
                        this.velocity.y += 4.5;
                        this.canJump = false;
                    }
                    break;
                case 'KeyT':
                    AudioEngine.playPhoneBeep();
                    PhoneEngine.toggle();
                    break;
                case 'KeyL':
                    Engine3D.toggleRoomLight();
                    break;
                case 'KeyE':
                    if (this.currentInteractable && this.isLocked) {
                        AudioEngine.playClick();
                        document.exitPointerLock();
                        this.currentInteractable.action();
                    }
                    break;
            }
        });

        document.addEventListener('keyup', (e) => {
            switch (e.code) {
                case 'KeyW': this.moveForward = false; break;
                case 'KeyA': this.moveLeft = false; break;
                case 'KeyS': this.moveBackward = false; break;
                case 'KeyD': this.moveRight = false; break;
            }
        });
    },

    update(delta) {
        if (!this.isStarted) return;

        this.velocity.x -= this.velocity.x * 10.0 * delta;
        this.velocity.z -= this.velocity.z * 10.0 * delta;
        this.velocity.y -= 9.8 * 1.5 * delta;

        this.direction.z = Number(this.moveForward) - Number(this.moveBackward);
        this.direction.x = Number(this.moveRight) - Number(this.moveLeft);
        this.direction.normalize();

        if (Engine3D.isFallback2D) {
            const pSpeed = 260 * delta;
            if (this.moveForward) Engine3D.fallbackPlayer.y -= pSpeed;
            if (this.moveBackward) Engine3D.fallbackPlayer.y += pSpeed;
            if (this.moveLeft) Engine3D.fallbackPlayer.x -= pSpeed;
            if (this.moveRight) Engine3D.fallbackPlayer.x += pSpeed;
            return;
        }
        const speed = 3.8;
        if (this.moveForward || this.moveBackward) this.velocity.z -= this.direction.z * speed * 8.0 * delta;
        if (this.moveLeft || this.moveRight) this.velocity.x -= this.direction.x * speed * 8.0 * delta;

        Engine3D.camera.translateX(-this.velocity.x * delta);
        Engine3D.camera.translateZ(this.velocity.z * delta);
        Engine3D.camera.position.y += this.velocity.y * delta;

        if (Engine3D.camera.position.y < 1.7) {
            this.velocity.y = 0;
            Engine3D.camera.position.y = 1.7;
            this.canJump = true;
        }

        const isMoving = this.moveForward || this.moveBackward || this.moveLeft || this.moveRight;
        if (isMoving && this.canJump) {
            this.headBobTimer += delta * 10;
            if (Math.sin(this.headBobTimer) < -0.95) {
                AudioEngine.playStep();
            }
        }

        // Strict physical room collision & boundary clamping
        if (Engine3D.currentLocation === 'server_room') {
            // Server aisle strictly between server racks (-2.2 to 2.2) and door to KVM (-8.2 to 8.5)
            Engine3D.camera.position.x = Math.max(-2.2, Math.min(2.2, Engine3D.camera.position.x));
            Engine3D.camera.position.z = Math.max(-8.2, Math.min(8.8, Engine3D.camera.position.z));
        } else if (Engine3D.currentLocation === 'apartment') {
            // Outer apartment bounds
            Engine3D.camera.position.x = Math.max(-5.5, Math.min(5.5, Engine3D.camera.position.x));
            Engine3D.camera.position.z = Math.max(-6.0, Math.min(6.0, Engine3D.camera.position.z));
            // Prevent clipping into bathroom partition wall (wall from -6 to -2 at z=0.5, door at x=-2, z=1.6 to 2.8)
            if (Engine3D.camera.position.x < -2.1 && Math.abs(Engine3D.camera.position.z - 0.5) < 0.35) {
                Engine3D.camera.position.z = Engine3D.camera.position.z > 0.5 ? 0.9 : 0.1;
            }
        } else if (Engine3D.currentLocation === 'office') {
            Engine3D.camera.position.x = Math.max(-13.0, Math.min(13.0, Engine3D.camera.position.x));
            Engine3D.camera.position.z = Math.max(-13.0, Math.min(13.0, Engine3D.camera.position.z));
        }

        this.checkInteraction();
    },

    checkInteraction() {
        if (typeof THREE === 'undefined' || !Engine3D.camera) return;
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(0, 0), Engine3D.camera);
        const intersects = raycaster.intersectObjects(Engine3D.interactiveObjects, false);

        const promptEl = document.getElementById('interaction-prompt');
        const promptText = document.getElementById('prompt-text');
        const reticle = document.getElementById('reticle');

        if (intersects.length > 0 && intersects[0].distance < 3.2) {
            const target = intersects[0].object.userData;
            if (target && target.isInteractive) {
                this.currentInteractable = target;
                promptEl.style.display = 'block';
                promptText.innerText = target.prompt;
                reticle.classList.add('active');
                return;
            }
        }

        this.currentInteractable = null;
        promptEl.style.display = 'none';
        reticle.classList.remove('active');
    }
};

/**
 * GAME APP & MODAL CONTROLLER
 */
/**
 * SERVER TERMINAL & DEVOPS INCIDENTS SYSTEM
 */

/**
 * HIRING & HH.RU JOB SEARCH SYSTEM
 */
const HiringEngine = {
    vacancies: [
        {
            id: 'vac-aura',
            title: 'Trainee / Junior Backend Developer (Python)',
            company: 'AuraCloud Solutions',
            salary: '75 000 ₽ на руки',
            reqSkills: ['py', 'sql', 'git'],
            reqText: 'Python, базовый SQL, Git. Обучение в сильной команде, БЦ "Сенатор".',
            desc: 'Разработка микросервисов, обработка платежей, работа с базами данных.'
        },
        {
            id: 'vac-support',
            title: 'Младший специалист L2 техподдержки',
            company: 'ООО "Вектор-ИТ"',
            salary: '45 000 ₽ на руки',
            reqSkills: ['linux', 'git'],
            reqText: 'Linux, Git, ответственность. Мониторинг логов и эникей-задачи.',
            desc: 'Работа в сменном графике, обработка обращений пользователей.'
        },
        {
            id: 'vac-devops',
            title: 'Junior DevOps / Младший администратор дата-центра',
            company: 'Дата-центр "Север"',
            salary: '80 000 ₽ на руки',
            reqSkills: ['linux', 'docker'],
            reqText: 'Linux, Docker, базовые сети. Работа с серверными стойками.',
            desc: 'Обслуживание инфраструктуры, перезапуск контейнеров, дежурства.'
        },
        {
            id: 'vac-middle-py',
            title: 'Middle Python Developer (FastAPI / PostgreSQL)',
            company: 'VK Tech / Mail.ru',
            salary: '190 000 ₽ на руки',
            reqSkills: ['py', 'sql', 'git', 'docker'],
            reqText: 'Python, PostgreSQL, Docker, Git. Опыт коммерческой разработки от 1.5 лет.',
            desc: 'Высоконагруженные API, асинхронный стек, оптимизация SQL-запросов.'
        },
        {
            id: 'vac-go-highload',
            title: 'Middle+ Go Developer (Highload / FinTech)',
            company: 'Ozon Fintech',
            salary: '250 000 ₽ на руки',
            reqSkills: ['golang', 'sql', 'docker'],
            reqText: 'Go (Golang), SQL, Docker. Курс по Go в резюме обязателен.',
            desc: 'Микросервисы платежного шлюза, обработка 50 000 RPS, шифрование транзакций.'
        },
        {
            id: 'vac-senior-k8s',
            title: 'Senior DevOps / SRE Инженер',
            company: 'Yandex Cloud',
            salary: '330 000 ₽ на руки',
            reqSkills: ['linux', 'docker', 'k8s'],
            reqText: 'Linux, Docker, Kubernetes, Helm. Опыт управления кластерами.',
            desc: 'Автоматизация CI/CD, отказоустойчивость инфраструктуры, дежурства 24/7.'
        },
        {
            id: 'vac-lead-architect',
            title: 'Principal Engineer / Lead System Architect',
            company: 'Тинькофф / T-Bank Technologies',
            salary: '460 000 ₽ на руки',
            reqSkills: ['py', 'golang', 'k8s', 'sysdesign'],
            reqText: 'System Design, Go/Python, K8s. Проектирование распределенных систем.',
            desc: 'Архитектурный надзор, шардирование хранилищ данных, менторинг техлидов.'
        }
    ],

    init() {
        this.renderVacancies();
        this.updateStatusPill();
    },

    toggleSkill(skillId) {
        AudioEngine.playClick();
        const idx = Game.state.career.mySkills.indexOf(skillId);
        const btn = document.getElementById('skill-' + skillId);

        if (idx === -1) {
            Game.state.career.mySkills.push(skillId);
            if (btn) btn.classList.add('active');
            GameApp.showToast('Навык добавлен', 'Вы указали этот навык в резюме.');
        } else {
            Game.state.career.mySkills.splice(idx, 1);
            if (btn) btn.classList.remove('active');
            GameApp.showToast('Навык удален', 'Навык убран из резюме.');
        }
        this.renderVacancies();
    },

    updateStatusPill() {
        const pill = document.getElementById('hh-status-pill');
        if (!pill) return;

        if (Game.state.career.isEmployed) {
            pill.innerText = '● Статус: Трудоустроен в ' + Game.state.career.company;
            pill.style.color = '#4ade80';
            pill.style.borderColor = 'rgba(16, 185, 129, 0.4)';
            pill.style.background = 'rgba(16, 185, 129, 0.15)';
        } else if (Game.state.career.appliedVacancy) {
            const v = Game.state.career.appliedVacancy;
            if (v.status === 'invited') {
                pill.innerText = '● Вас пригласили на собеседование в ' + v.company + '!';
                pill.style.color = '#38bdf8';
                pill.style.borderColor = 'rgba(56, 189, 248, 0.4)';
                pill.style.background = 'rgba(56, 189, 248, 0.15)';
            } else {
                pill.innerText = '● Резюме на рассмотрении в ' + v.company + ' (ожидайте 1 день)';
                pill.style.color = '#fbbf24';
                pill.style.borderColor = 'rgba(245, 158, 11, 0.4)';
                pill.style.background = 'rgba(245, 158, 11, 0.15)';
            }
        } else {
            pill.innerText = '● Статус: Безработный (Активный поиск)';
            pill.style.color = '#f87171';
            pill.style.borderColor = 'rgba(239, 68, 68, 0.4)';
            pill.style.background = 'rgba(239, 68, 68, 0.15)';
        }
    },

    renderVacancies() {
        const list = document.getElementById('hh-vacancies-list');
        if (!list) return;
        list.innerHTML = '';

        this.vacancies.forEach(vac => {
            const hasAllSkills = vac.reqSkills.every(s => Game.state.career.mySkills.includes(s));
            const card = document.createElement('div');
            card.className = 'vacancy-card';

            const isApplied = Game.state.career.appliedVacancy && Game.state.career.appliedVacancy.id === vac.id;
            let actionBtnHtml = '';

            if (Game.state.career.isEmployed) {
                actionBtnHtml = '<span style="color:#64748b; font-size:12px;">Вы уже работаете</span>';
            } else if (isApplied) {
                if (Game.state.career.appliedVacancy.status === 'invited') {
                    actionBtnHtml = '<button class="ide-btn" style="background:#0284c7; border-color:#38bdf8; color:#fff;" onclick="GameApp.closeModal(); GameApp.openCommuteDialog();">🚪 Ехать на собеседование</button>';
                } else {
                    actionBtnHtml = '<span style="color:#fbbf24; font-size:12px; font-weight:600;">⏳ На рассмотрении</span>';
                }
            } else {
                actionBtnHtml = `<button class="ide-btn" style="${hasAllSkills ? 'background:#2563eb; border-color:#3b82f6; color:#fff;' : 'background:#334155; opacity:0.8;'}" onclick="HiringEngine.apply('${vac.id}')">Откликнуться на вакансию</button>`;
            }

            card.innerHTML = `
                <div style="flex:1;">
                    <div class="vac-title">${vac.title}</div>
                    <div class="vac-company">🏢 ${vac.company}</div>
                    <div class="vac-salary">${vac.salary}</div>
                    <div class="vac-reqs">Требования: ${vac.reqText}</div>
                    <div style="font-size:11px; color:#64748b; margin-top:4px;">${vac.desc}</div>
                </div>
                <div>${actionBtnHtml}</div>
            `;
            list.appendChild(card);
        });
    },

    apply(vacId) {
        AudioEngine.playSuccess();
        const vac = this.vacancies.find(v => v.id === vacId);
        if (!vac) return;

        const hasAllSkills = vac.reqSkills.every(s => Game.state.career.mySkills.includes(s));
        if (!hasAllSkills) {
            UIExtras.confirm(
                'Неполное соответствие',
                'В вашем резюме указаны не все требуемые навыки для этой вакансии. Всё равно отправить отклик?',
                () => this._submitApplication(vacId)
            );
            return;
        }
        this._submitApplication(vacId);
    },
    _submitApplication(vacId) {
        const vac = this.vacancies.find(v => v.id === vacId);
        if (!vac) return;

        Game.state.career.appliedVacancy = {
            id: vac.id,
            title: vac.title,
            company: vac.company,
            status: 'applied',
            appliedDay: Game.state.dayIndex
        };

        this.updateStatusPill();
        this.renderVacancies();
        GameApp.showToast('Отклик отправлен!', `Резюме ушло в ${vac.company}. Ответ придёт на следующий день.`, 'success');
    },

    cancelInterview() {
        document.getElementById('interview-modal').style.display = 'none';
        document.getElementById('interactive-overlay').style.display = 'none';
        document.getElementById('game-canvas').requestPointerLock();
    }
};

/**
 * TECHNICAL INTERVIEW ENGINE (Собеседование)
 */
const InterviewEngine = {
    questions: [
        {
            title: '1. Вопрос по языку Python',
            text: 'В чём ключевое различие между списком (list) и кортежем (tuple) в Python?',
            answers: [
                { text: 'Кортеж неизменяемый (immutable), а элементы списка можно добавлять и удалять.', isCorrect: true },
                { text: 'Список работает только с целыми числами, а кортеж со строками.', isCorrect: false },
                { text: 'Разницы нет, это устаревшие синонимы из ранних версий Python.', isCorrect: false }
            ]
        },
        {
            title: '2. Вопрос по системе контроля версий Git',
            text: 'Что происходит при выполнении команды git commit -m "feat: add api"?',
            answers: [
                { text: 'Код мгновенно загружается на удаленный сервер GitHub.', isCorrect: false },
                { text: 'Изменения из индекса (staging) фиксируются в локальной истории репозитория.', isCorrect: true },
                { text: 'Все измененные файлы стираются с жесткого диска.', isCorrect: false }
            ]
        },
        {
            title: '3. Вопрос по базам данных и SQL',
            text: 'Какой SQL-запрос выберет пользователей со статусом "active" и возрастом от 18 лет?',
            answers: [
                { text: 'SELECT * FROM users WHERE status = \'active\' AND age >= 18;', isCorrect: true },
                { text: 'GET USERS WITH status == \'active\' OR age > 18;', isCorrect: false },
                { text: 'FILTER users BY status AND age > 18;', isCorrect: false }
            ]
        },
        {
            title: '4. Вопрос по архитектуре и производительности',
            text: 'Что такое проблема N+1 запросов при работе с реляционными базами данных?',
            answers: [
                { text: 'Это когда база автоматически кэширует ровно N+1 результатов.', isCorrect: false },
                { text: 'Это когда в цикле для каждой из N записей делается отдельный SQL-запрос, перегружая БД.', isCorrect: true },
                { text: 'Это ошибка компилятора, возникающая при нехватке оперативной памяти.', isCorrect: false }
            ]
        }
    ],

    start() {
        Game.state.career.interviewScore = 0;
        Game.state.career.interviewCurrentQ = 0;

        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'none';
        document.getElementById('domestic-modal').style.display = 'none';
        document.getElementById('interview-modal').style.display = 'flex';

        this.renderCurrentQuestion();
    },

    renderCurrentQuestion() {
        const qIndex = Game.state.career.interviewCurrentQ;
        const total = this.questions.length;
        document.getElementById('interview-progress-pill').innerText = `Вопрос ${qIndex + 1} из ${total}`;

        const q = this.questions[qIndex];
        document.getElementById('interview-question-text').innerText = `${q.title}:\n${q.text}`;

        const answersList = document.getElementById('interview-answers-list');
        answersList.innerHTML = '';

        q.answers.forEach((ans, idx) => {
            const btn = document.createElement('button');
            btn.className = 'answer-btn';
            btn.innerText = ans.text;
            btn.onclick = () => this.handleAnswer(ans.isCorrect);
            answersList.appendChild(btn);
        });
    },

    handleAnswer(isCorrect) {
        AudioEngine.playClick();
        if (isCorrect) {
            Game.state.career.interviewScore++;
            GameApp.showToast('Ответ принят', 'Тимлид кивнул с одобрением.', 'success');
        } else {
            GameApp.showToast('Ответ принят', 'Тимлид сделал пометку в блокноте.', 'warning');
        }

        Game.state.career.interviewCurrentQ++;

        if (Game.state.career.interviewCurrentQ < this.questions.length) {
            this.renderCurrentQuestion();
        } else {
            this.finishInterview();
        }
    },

    finishInterview() {
        const score = Game.state.career.interviewScore;
        const passed = score >= 3;

        const answersList = document.getElementById('interview-answers-list');
        answersList.innerHTML = '';

        if (passed) {
            AudioEngine.playSuccess();
            Game.state.career.isEmployed = true;
            Game.state.career.title = 'Trainee / Junior Backend Developer';
            Game.state.career.company = 'AuraCloud Solutions';
            Game.state.finances.salary = 75000;
            Game.state.career.reputation = 50;

            document.getElementById('interview-question-text').innerHTML = `
                <div style="color:#4ade80; font-size:18px; font-weight:700; margin-bottom:10px;">
                    🎉 Поздравляем! Вы прошли собеседование (${score} из 4 верно)!
                </div>
                <div style="line-height:1.6; color:#e2e8f0;">
                    Тимлид Артём: <em>"Отличные фундаментальные знания! Мы готовы сделать вам оффер на позицию <strong>Trainee / Junior Backend Developer</strong> с окладом <strong>75 000 ₽</strong>. Вот ваш электронный пропуск. Теперь вы полноправный сотрудник компании! Ваше рабочее место в центре зала, подключайтесь к спринту."</em>
                </div>
            `;

            const btn = document.createElement('button');
            btn.className = 'ide-btn';
            btn.style.cssText = 'background:#2563eb; color:#fff; padding:12px 24px; font-size:14px; margin-top:14px; align-self:flex-start;';
            btn.innerText = '🚀 Принять оффер и занять рабочее место';
            btn.onclick = () => {
                HiringEngine.cancelInterview();
                GameApp.updateHUD();
                GameApp.showToast('Трудоустройство оформлено!', 'Вы приняты в штат AuraCloud Solutions. Оклад 75 000 ₽.', 'success');
            };
            answersList.appendChild(btn);

        } else {
            document.getElementById('interview-question-text').innerHTML = `
                <div style="color:#f87171; font-size:18px; font-weight:700; margin-bottom:10px;">
                    Результат собеседования: ${score} из 4
                </div>
                <div style="line-height:1.6; color:#cbd5e1;">
                    Тимлид Артём: <em>"К сожалению, сегодня правильных ответов не хватило для оффера. Рекомендую дома перечитать основы Python и SQL, подтянуть теорию и через пару дней откликнуться снова на hh.ru."</em>
                </div>
            `;

            const btn = document.createElement('button');
            btn.className = 'ide-btn';
            btn.style.cssText = 'padding:10px 20px; margin-top:14px;';
            btn.innerText = 'Вернуться домой готовиться';
            btn.onclick = () => {
                HiringEngine.cancelInterview();
                GameApp.travelTo('apartment', 'metro', 57, 45);
            };
            answersList.appendChild(btn);
        }

        HiringEngine.updateStatusPill();
        GameApp.updateHUD();
    }
};



/**
 * OZON IT-MARKET CATALOG & SHOPPING SYSTEM
 */

/**
 * DNS DIGITAL & HARDWARE STORE CATALOG
 */
/**
 * DNS MEGA-STORE CATALOG (dns-shop.ru)
 */
const DnsCatalog = [
    // 💻 КОМПЬЮТЕРЫ И НОУТБУКИ
    {
        id: 'dns-macbook-m3',
        category: 'laptops',
        title: 'Apple MacBook Pro 16" M3 Max (64 ГБ RAM, 1 ТБ SSD, Space Black)',
        price: 349000,
        icon: '💻',
        badge: 'Флагман Apple',
        desc: '16-ядерный CPU, 40-ядерный GPU. 128 ГБ/с пропускная способность памяти. Сборка проекта за секунды.',
        benefit: '+50% к скорости компиляции, открывает доступ к элитным Highload задачам.'
    },
    {
        id: 'dns-rog-zephyrus',
        category: 'laptops',
        title: 'Игровой ноутбук ASUS ROG Zephyrus G16 (OLED 240Hz, RTX 4080)',
        price: 245000,
        icon: '💻',
        badge: 'OLED 240Hz',
        desc: 'Тонкий алюминиевый корпус, процессор Intel Core Ultra 9, видеокарта RTX 4080 12GB.',
        benefit: '+30% к скорости решения задач, мобильность на высшем уровне.'
    },
    {
        id: 'dns-gaming-pc',
        category: 'pc',
        title: 'ПК DNS Gaming Extreme (Core i9-14900K, RTX 4090 24GB, 64GB DDR5)',
        price: 380000,
        icon: '🖥️',
        badge: 'Кастомный супер-ПК',
        desc: 'Ультимативная рабочая станция в корпусе Lian Li O11 Dynamic с водяным охлаждением.',
        benefit: '+45% к опыту (EXP) за все задачи спринта, компиляция за 0.01 сек.'
    },

    // 🎮 КОМПЛЕКТУЮЩИЕ ДЛЯ ПК
    {
        id: 'dns-rtx4090',
        category: 'pc',
        title: 'Видеокарта ASUS ROG Strix GeForce RTX 4090 24GB OC Edition',
        price: 215000,
        icon: '🎮',
        badge: 'Топ-1 Графика',
        desc: '24 ГБ GDDR6X, тензорные ядра 4-го поколения. Аппаратный запуск локальных LLM и нейросетей.',
        benefit: '+40% EXP за задачи, моментальный расчет сложных алгоритмов.'
    },
    {
        id: 'dns-ryzen9',
        category: 'pc',
        title: 'Процессор AMD Ryzen 9 7950X3D (16 ядер, 32 потока, 144MB Cache)',
        price: 68000,
        icon: '🧠',
        badge: '3D V-Cache',
        desc: 'Рекордная производительность в многопоточных задачах и сборке микросервисов.',
        benefit: '+20% к скорости решения задач в IDE, снижает утомляемость на 15%.'
    },
    {
        id: 'dns-watercooling',
        category: 'pc',
        title: 'Кастомная СЖО NZXT Kraken Elite 360 RGB с LCD-дисплеем',
        price: 26000,
        icon: '❄️',
        badge: 'Тишина & Мороз',
        desc: 'Бесшумное охлаждение с выводом температуры CPU и GIF-анимаций на помпу.',
        benefit: 'Тишина в комнате: -15% к стрессу при работе за ПК.'
    },
    {
        id: 'dns-ssd-990pro',
        category: 'pc',
        title: 'SSD NVMe M.2 4TB Samsung 990 PRO (7450 МБ/с)',
        price: 42000,
        icon: '💾',
        badge: '7450 МБ/с',
        desc: 'Сверхбыстрый твердотельный накопитель. Базы данных и контейнеры стартуют за мгновение.',
        benefit: 'Устраняет любые задержки при чтении файлов и сборке.'
    },

    // 🖥️ МОНИТОРЫ
    {
        id: 'dns-samsung-g9',
        category: 'monitors',
        title: 'Изогнутый 49" монитор Samsung Odyssey OLED G9 (5120x1440, 240Hz)',
        price: 159000,
        icon: '🖥️',
        badge: '49" Super Ultrawide',
        desc: 'Матрица QD-OLED, радиус кривизны 1800R. Помещается IDE, браузер, терминал и мессенджер.',
        benefit: '+35% к опыту (EXP), панорамный обзор кода без переключения окон.'
    },
    {
        id: 'dns-lg-34',
        category: 'monitors',
        title: '4K Ultrawide монитор 34" LG UltraFine Nano IPS (144Hz, USB-C)',
        price: 58000,
        icon: '🖥️',
        badge: '34" Curved IPS',
        desc: 'Идеальная цветопередача DCI-P3 98%, подключение одним кабелем Type-C с зарядкой 90W.',
        benefit: '+25% к опыту (EXP) за задачи, отображается в 3D на столе.'
    },

    // 📱 СМАРТФОНЫ И ГАДЖЕТЫ
    {
        id: 'dns-iphone-16',
        category: 'smartphones',
        title: 'Смартфон Apple iPhone 16 Pro Max 1TB (Natural Titanium)',
        price: 198000,
        icon: '📱',
        badge: 'Новинка 2026',
        desc: 'Титановый корпус, чип A18 Pro, 48MP камера с кнопкой Camera Control. Статус в IT.',
        benefit: 'Престиж среди коллег (+15 репутации), быстрый доступ к мобильным сервисам.'
    },
    {
        id: 'dns-applewatch',
        category: 'smartphones',
        title: 'Смарт-часы Apple Watch Ultra 2 (Titanium, Sapphire Glass)',
        price: 82000,
        icon: '⌚',
        badge: 'Здоровье & Биометрия',
        desc: 'Мониторинг пульса, вариабельности ритма, предупреждение о выгорании и стрессе.',
        benefit: 'Защищает от падения здоровья ниже 75%, улучшает контроль показателей.'
    },
    {
        id: 'dns-ipad',
        category: 'smartphones',
        title: 'Планшет Apple iPad Pro 13" M4 (OLED, 256GB + Apple Pencil Pro)',
        price: 149000,
        icon: '📱',
        badge: 'OLED Display M4',
        desc: 'Идеальный инструмент для чтения технической литературы и проектирования архитектуры.',
        benefit: '+25% к эффективности изучения новых технологий.'
    },

    // 🎧 ПЕРИФЕРИЯ, СТРИМИНГ И ЗВУК
    {
        id: 'dns-microphone',
        category: 'audio',
        title: 'Студийный микрофон Shure SM7B + звуковая карта Focusrite Scarlett',
        price: 52000,
        icon: '🎙️',
        badge: 'Студийный звук',
        desc: 'Культовый динамический микрофон на пантографе. Радио-голос на дейли-созвонах.',
        benefit: 'Появляется в 3D на столе! Уважение тимлида на Standup: +20 к репутации.'
    },
    {
        id: 'dns-sony-xm5',
        category: 'audio',
        title: 'Наушники Sony WH-1000XM5 с активным шумоподавлением',
        price: 32000,
        icon: '🎧',
        badge: 'ANC Шумоподавление',
        desc: 'Топовое шумоподавление. Спасает от шума вентиляторов серверной стойки и опенспейса.',
        benefit: '-40% стресса в шумных локациях (серверная, опенспейс, метро).'
    },
    {
        id: 'dns-webcam',
        category: 'audio',
        title: 'Веб-камера Elgato Facecam Pro (4K 60FPS, Sony Starvis Sensor)',
        price: 35000,
        icon: '📷',
        badge: '4K Ultra HD',
        desc: 'Студийная картинка телевизионного качества на онлайн-встречах и собеседованиях.',
        benefit: '+15% к уверенности и шансу получить оффер на собеседовании.'
    },
    {
        id: 'dns-router',
        category: 'audio',
        title: 'Флагманский роутер ASUS ROG Rapture GT-AXE16000 (Wi-Fi 6E)',
        price: 24000,
        icon: '📡',
        badge: '10 Гбит/с • 0 ping',
        desc: 'Четырехдиапазонный игровой маршрутизатор. Мгновенная синхронизация репозиториев.',
        benefit: 'Устраняет любые сетевые лаги, ускоряет пуш в Git.'
    },

    // 🕹️ КОНСОЛИ И ГЕЙМИНГ
    {
        id: 'dns-ps5',
        category: 'gaming',
        title: 'Игровая консоль Sony PlayStation 5 Slim + геймпад DualSense',
        price: 56000,
        icon: '🎮',
        badge: '4K HDR Гейминг',
        desc: 'Появляется в 3D на полке у монитора! Погружение в эксклюзивы с тактильной отдачей.',
        benefit: 'Вечерний гейминг полностью снимает стресс рабочего дня (-45% стресса).'
    },
    {
        id: 'dns-steamdeck',
        category: 'gaming',
        title: 'Портативная консоль Valve Steam Deck OLED 1TB',
        price: 72000,
        icon: '🕹️',
        badge: 'OLED 90Hz Гейминг',
        desc: 'Полноценный портативный ПК с сочным экраном. Играйте в любимые тайтлы на диване.',
        benefit: 'Позволяет расслабиться в любой момент (-35% стресса, +15% настроения).'
    }
];

const DnsEngine = {
    currentCategory: 'all',
    searchQuery: '',
    sortOrder: 'popular',

    init() {
        this.render();
    },

    filterCategory(cat) {
        AudioEngine.playClick();
        this.currentCategory = cat;
        document.querySelectorAll('#app-dns .shop-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.innerText.toLowerCase().includes(cat.toLowerCase()) || (cat === 'all' && btn.innerText.includes('Все')));
        });
        this.render();
    },

    onSearch(q) {
        this.searchQuery = q.trim().toLowerCase();
        this.render();
    },

    onSort(s) {
        AudioEngine.playClick();
        this.sortOrder = s;
        this.render();
    },

    render() {
        const grid = document.getElementById('dns-products-grid');
        const balEl = document.getElementById('dns-balance-display');
        if (balEl) balEl.innerText = `${Game.state.finances.rubles.toLocaleString('ru-RU')} ₽`;
        if (!grid) return;
        grid.innerHTML = '';

        let items = this.currentCategory === 'all' 
            ? [...DnsCatalog] 
            : DnsCatalog.filter(i => i.category === this.currentCategory);

        if (this.searchQuery) {
            items = items.filter(i => i.title.toLowerCase().includes(this.searchQuery) || i.desc.toLowerCase().includes(this.searchQuery));
        }

        if (this.sortOrder === 'price_asc') {
            items.sort((a, b) => a.price - b.price);
        } else if (this.sortOrder === 'price_desc') {
            items.sort((a, b) => b.price - a.price);
        } else if (this.sortOrder === 'benefit') {
            items.sort((a, b) => b.title.length - a.title.length);
        }

        if (items.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; padding: 32px; text-align: center; color: #94a3b8; background: #0f172a; border-radius: 12px; border: 1px dashed #334155;">
                    По вашему запросу товаров не найдено. Попробуйте изменить параметры поиска.
                </div>
            `;
            return;
        }

        items.forEach(item => {
            const isOwned = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes(item.id);
            const canAfford = Game.state.finances.rubles >= item.price;
            const splitPrice = Math.round(item.price / 4);

            const card = document.createElement('div');
            card.className = `shop-card ${isOwned ? 'purchased' : ''}`;

            let btnHtml = '';
            if (isOwned) {
                btnHtml = `<button class="shop-buy-btn bought" disabled>✅ Куплено</button>`;
            } else if (!canAfford) {
                btnHtml = `
                    <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end;">
                        <button class="btn-split-buy" onclick="DnsEngine.buySplit('${item.id}')">В Сплит (4 × ${splitPrice.toLocaleString('ru-RU')} ₽)</button>
                        <button class="shop-buy-btn unaffordable" onclick="DnsEngine.buyItem('${item.id}')">Купить за ${item.price.toLocaleString('ru-RU')} ₽</button>
                    </div>
                `;
            } else {
                btnHtml = `
                    <div style="display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end;">
                        <button class="btn-split-buy" onclick="DnsEngine.buySplit('${item.id}')">Сплит (4 × ${splitPrice.toLocaleString('ru-RU')} ₽)</button>
                        <button class="shop-buy-btn" style="background:#ea580c; border-color:#f97316;" onclick="DnsEngine.buyItem('${item.id}')">🛒 Купить за ${item.price.toLocaleString('ru-RU')} ₽</button>
                    </div>
                `;
            }

            card.innerHTML = `
                <div>
                    <div class="shop-card-top">
                        <div class="shop-item-icon-box" style="background:#431407; border-color:#9a3412;">${item.icon}</div>
                        <div class="shop-item-details">
                            <span class="shop-item-badge" style="background:rgba(249,115,22,0.15); color:#fb923c; border-color:rgba(249,115,22,0.4);">${item.badge}</span>
                            <div class="shop-item-title">${item.title}</div>
                            <div class="shop-item-desc">${item.desc}</div>
                            <div class="dns-warranty-tag">✓ В наличии в ТЦ "Галерея" (СПб) • Гарантия ДНС 24 мес.</div>
                        </div>
                    </div>
                    <div class="shop-item-perk" style="border-color:#9a3412;">
                        <span>⚡</span> <span><strong>Характеристика:</strong> ${item.benefit}</span>
                    </div>
                </div>
                <div class="shop-card-bottom">
                    <div>
                        <div class="shop-item-price">${item.price.toLocaleString('ru-RU')} ₽</div>
                        <div style="font-size:10px; color:#a855f7;">Рассрочка 0-0-12 от 0 ₽</div>
                    </div>
                    <div>${btnHtml}</div>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    buyItem(itemId) {
        const item = DnsCatalog.find(i => i.id === itemId);
        if (!item) return;

        if (Game.state.finances.rubles < item.price) {
            AudioEngine.playError();
            GameApp.showToast('Недостаточно средств', `Товар в ДНС стоит ${item.price.toLocaleString('ru-RU')} ₽. Вы можете взять его в Сплит/Рассрочку!`, 'warning');
            return;
        }

        Game.state.finances.rubles -= item.price;
        AudioEngine.playBuy();

        if (!Game.state.inventory) Game.state.inventory = { items: [], consumables: { energyDrink: 2, coffeeBeans: 10 } };
        if (!Game.state.stats) Game.state.stats = { totalEarned: 48500, tasksCompleted: 0, serverIncidentsResolved: 0, itemsBought: 0, energyDrinksUsed: 0, coffeeMade: 0, daysPlayed: 1 };

        if (!Game.state.inventory.items.includes(item.id)) {
            Game.state.inventory.items.push(item.id);
        }
        Game.state.stats.itemsBought++;

        GameApp.showToast('🛒 Покупка в ДНС!', `${item.title} успешно оплачен! Чек и гарантийный талон в DevOS.`, 'success');

        if (Engine3D && Engine3D.scene) {
            Engine3D.buildLocation(Engine3D.currentLocation);
        }

        this.render();
        InventoryEngine.render();
        ProfileEngine.render();
        GameApp.updateHUD();
        SaveSystem.save();
    },

    buySplit(itemId) {
        const item = DnsCatalog.find(i => i.id === itemId);
        if (!item) return;

        const firstPayment = Math.round(item.price / 4);
        if (Game.state.finances.rubles < firstPayment) {
            AudioEngine.playError();
            GameApp.showToast('Недостаточно средств на первый платеж', `Для оформления Сплита требуется первый платеж 25% (${firstPayment.toLocaleString('ru-RU')} ₽).`, 'warning');
            return;
        }

        Game.state.finances.rubles -= firstPayment;
        AudioEngine.playBuy();

        if (!Game.state.inventory) Game.state.inventory = { items: [], consumables: { energyDrink: 2, coffeeBeans: 10 } };
        if (!Game.state.stats) Game.state.stats = { totalEarned: 48500, tasksCompleted: 0, serverIncidentsResolved: 0, itemsBought: 0, energyDrinksUsed: 0, coffeeMade: 0, daysPlayed: 1 };

        if (!Game.state.inventory.items.includes(item.id)) {
            Game.state.inventory.items.push(item.id);
        }
        Game.state.stats.itemsBought++;

        GameApp.showToast('✨ Яндекс Сплит 0%!', `Товар ${item.title} получен! Списан 1-й платеж ${firstPayment.toLocaleString('ru-RU')} ₽.`, 'success');

        if (Engine3D && Engine3D.scene) {
            Engine3D.buildLocation(Engine3D.currentLocation);
        }

        this.render();
        InventoryEngine.render();
        ProfileEngine.render();
        GameApp.updateHUD();
        SaveSystem.save();
    }
};

const LemanaCatalog = [
    // 🪑 СТОЛЫ, СТУЛЬЯ И КРОВАТИ (МЕБЕЛЬ ДЛЯ КВАРТИРЫ)
    {
        id: 'lemana-chair-samurai',
        category: 'furniture',
        title: 'Эргономичное рабочее кресло Metta Samurai Black Edition',
        price: 28500,
        icon: '🪑',
        badge: 'Сетка & Хром',
        desc: 'Сверхпрочная кевларовая сетка, регулируемый поясничный упор и 3D-подголовник. Стандарт комфорта разработчика.',
        benefit: 'Появляется в 3D на рабочем месте! Снижает усталость спины при кодинге на 20%.'
    },
    {
        id: 'lemana-chair-herman',
        category: 'furniture',
        title: 'Ортопедическое кресло Herman Miller Aeron Remastered',
        price: 95000,
        icon: '🪑',
        badge: 'Top-1 Кресло в мире',
        desc: 'Легендарное кресло силиконовой долины с мембраной 8Z Pellicle. Забудьте о любых болях в теле навсегда.',
        benefit: 'Появляется в 3D! Здоровье персонажа зафиксировано, энергия расходуется на 30% медленнее.'
    },
    {
        id: 'lemana-chair-secretlab',
        category: 'furniture',
        title: 'Геймерское кресло Secretlab Titan Evo (Cyberpunk 2077 Edition)',
        price: 49000,
        icon: '🪑',
        badge: 'Cyberpunk Edition',
        desc: 'Кожа NEO Hybrid, 4-позиционная поясничная система L-ADAPT и магнитная подушка с охлаждающим гелем.',
        benefit: 'Появляется в 3D! Снижает рабочий стресс на 35%, дает +10% к фокусу.'
    },
    {
        id: 'lemana-desk-electric',
        category: 'furniture',
        title: 'Моторный стол с регулировкой высоты Sit-Stand (Массив Дуба 160x80)',
        price: 42000,
        icon: '🖥️',
        badge: 'Электропривод Sit-Stand',
        desc: 'Два бесшумных мотора, сенсорный пульт с памятью на 4 высоты. Позволяет чередовать работу стоя и сидя.',
        benefit: 'Появляется в 3D со светящимся пультом! +20% к здоровью, энергия восстанавливается быстрее.'
    },
    {
        id: 'lemana-desk-loft',
        category: 'furniture',
        title: 'Угловой стол разработчика Loft Architect (180x120 см, Ясень/Металл)',
        price: 34000,
        icon: '🖥️',
        badge: 'Массив Ясеня Лофт',
        desc: 'Толстая цельноламельная столешница 40 мм на мощном стальном подстолье. Встроенный кабель-канал и розетки.',
        benefit: 'Появляется в 3D! +25% полезного пространства для железа, +15% к опыту EXP.'
    },
    {
        id: 'lemana-desk-scandi',
        category: 'furniture',
        title: 'Минималистичный белый стол Scandi Studio с органайзером проводов',
        price: 19500,
        icon: '🖥️',
        badge: 'Сканди Минимализм',
        desc: 'Белоснежная матовая поверхность с покрытием Soft-Touch против отпечатков пальцев.',
        benefit: 'Появляется в 3D! Создает светлый просторный сетап, +10% к концентрации.'
    },
    {
        id: 'lemana-bed-floating',
        category: 'furniture',
        title: 'Парящая кровать King Size 180x200 с велюровым изголовьем и LED',
        price: 48000,
        icon: '🛏️',
        badge: 'Парящая King Size',
        desc: 'Эффект парения в воздухе со скрытой теплой контурной подсветкой по периметру и высоким мягким велюровым изголовьем.',
        benefit: 'Появляется в 3D в комнате! Сон на кровати восстанавливает энергию до 100% за 6 часов, стресс = 0%.'
    },
    {
        id: 'lemana-bed-askona',
        category: 'furniture',
        title: 'Анатомический матрас премиум-класса Askona Ergomotion (180x200)',
        price: 36000,
        icon: '🛏️',
        badge: 'Эффект Невесомости',
        desc: '1000 независимых микропружин и слой пены с памятью формы Memory Foam. Мгновенное мышечное расслабление.',
        benefit: 'Здоровье восстанавливается до 100% во время каждого сна, глубокий качественный отдых.'
    },
    {
        id: 'lemana-bed-loft',
        category: 'furniture',
        title: 'Кровать-подиум Loft Wood из массива сосны с выдвижными ящиками',
        price: 29000,
        icon: '🛏️',
        badge: 'Массив Сосны',
        desc: 'Экологичный массив дерева под матовым маслом. 4 вместительных ящика для вещей и постельного белья.',
        benefit: 'Появляется в 3D! Стильный эко-подиум, +20% к энергии после сна.'
    },
    {
        id: 'lemana-walls-scandi',
        category: 'walls',
        title: 'Моющиеся фактурные обои «Скандинавский серый шёлк»',
        price: 12500,
        icon: '🎨',
        badge: 'Сканди-интерьер',
        desc: 'Светлые бесшовные флизелиновые обои. Визуально расширяют пространство, создают спокойную светлую атмосферу.',
        benefit: 'Меняет цвет и текстуру стен квартиры в 3D! +15% к концентрации, -10% к накоплению стресса.'
    },
    {
        id: 'lemana-walls-loft',
        category: 'walls',
        title: 'Декоративная кладка «Клинкерный кирпич Лофт & Графит»',
        price: 18000,
        icon: '🧱',
        badge: 'Индустриальный Лофт',
        desc: 'Фактурная стена под терракотовый кирпич с элементами темного бетона. Стильная берлога senior-разработчика.',
        benefit: 'Преображает квартиру в стильный лофт в 3D! +20% к рабочему настрою.'
    },
    {
        id: 'lemana-acoustic-slats',
        category: 'walls',
        title: 'Акустические деревянные рейки из дуба (Звукопоглощение)',
        price: 14500,
        icon: '🪵',
        badge: 'Студийная акустика',
        desc: 'Стеновые панели из натурального шпона дуба на войлочной основе. Устраняют реверберацию и эхо.',
        benefit: 'Появляются на стене прямо за рабочим столом в 3D! -25% к стрессу при созвонах.'
    },
    {
        id: 'lemana-floor-parquet',
        category: 'floor',
        title: 'Инженерная доска «Французская ёлочка (Дуб Шампань)»',
        price: 28000,
        icon: '🪵',
        badge: 'Премиум паркет',
        desc: 'Благородный геометрический паркет под матовым лаком. Не скрипит, приятно ходить босиком.',
        benefit: 'Меняет текстуру пола квартиры в 3D на элитную французскую елочку! +15% к уюту.'
    },
    {
        id: 'lemana-floor-tile',
        category: 'floor',
        title: 'Керамогранит под мрамор Calacatta Gold (Кварцвинил)',
        price: 22000,
        icon: '🏛️',
        badge: 'Мраморный блеск',
        desc: 'Крупноформатные плиты под белоснежный итальянский мрамор с золотистыми прожилками.',
        benefit: 'Превращает пол в зеркальный мрамор в 3D! Идеальная чистота.'
    },
    {
        id: 'lemana-light-track',
        category: 'light',
        title: 'Магнитная трековая спот-система со смарт-диммером',
        price: 16000,
        icon: '💡',
        badge: 'Трековый свет',
        desc: 'Поворотные споты с высоким индексом цветопередачи Ra>95. Мягкий рассеянный свет без мерцания.',
        benefit: 'Появляется на потолке в 3D! Снижает утомляемость глаз при ночном кодинге на 20%.'
    },
    {
        id: 'lemana-neon-strip',
        category: 'light',
        title: 'Контурная RGB Neon подсветка потолка и плинтусов',
        price: 8500,
        icon: '🌈',
        badge: 'Cyberpunk Neon',
        desc: 'Адресная светодиодная лента в силиконовом рассеивателе. Атмосферное неоновое свечение Cyan / Magenta.',
        benefit: 'Включает неоновое киберпанк-освещение по периметру комнаты в 3D! -15% стресса.'
    },
    {
        id: 'lemana-monstera',
        category: 'decor',
        title: 'Живая Монстера деликатесная в керамическом кашпо (1.4 м)',
        price: 48000,
        icon: '🌿',
        badge: 'Живые джунгли',
        desc: 'Крупное тропическое растение с резными листьями. Насыщает комнату чистым кислородом.',
        benefit: 'Появляется в 3D у окна! +10% к восстановлению сил.'
    },
    {
        id: 'lemana-blackout-curtains',
        category: 'decor',
        title: 'Шторы Blackout с электрокарнизом и пультом ДУ',
        price: 12000,
        icon: '🪟',
        badge: '100% Затенение',
        desc: 'Плотная трёхслойная светонепроницаемая ткань. Блокирует уличные фонари и утреннее солнце.',
        benefit: 'Появляются на окне в 3D! Глубокий восстанавливающий сон (+25% к энергии после сна).'
    },
    {
        id: 'lemana-bath-shower',
        category: 'bath',
        title: 'Тропическая душевая стойка Grohe Rainshower с термостатом',
        price: 26000,
        icon: '🚿',
        badge: 'Grohe Rainshower',
        desc: 'Широкая верхняя лейка 310 мм с эффектом тёплого летнего дождя и защитой от перепадов температуры.',
        benefit: 'Устанавливается в ванной! Принятие душа дает +35% к здоровью и мгновенно смывает стресс.'
    },
    {
        id: 'lemana-bath-mirror',
        category: 'bath',
        title: 'Зеркало в ванную с круговой LED-подсветкой и антизапотеванием',
        price: 9500,
        icon: '🪞',
        badge: 'Smart Touch Mirror',
        desc: 'Сенсорное включение, плавная регулировка теплоты света, встроенный подогрев полотна.',
        benefit: 'Появляется над раковиной в ванной комнате с ярким светящимся кругом! Утреннее умывание бодрит на +25% энергии.'
    }
];

const LemanaEngine = {
    currentCategory: 'all',

    init() {
        this.render();
    },

    filterCategory(cat) {
        AudioEngine.playClick();
        this.currentCategory = cat;
        document.querySelectorAll('#app-lemana .shop-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.innerText.toLowerCase().includes(cat.toLowerCase()) || (cat === 'all' && btn.innerText.includes('Все')));
        });
        this.render();
    },

    render() {
        const grid = document.getElementById('lemana-products-grid');
        const balEl = document.getElementById('lemana-balance-display');
        if (balEl) balEl.innerText = `${Game.state.finances.rubles.toLocaleString('ru-RU')} ₽`;
        if (!grid) return;
        grid.innerHTML = '';

        const items = this.currentCategory === 'all' 
            ? LemanaCatalog 
            : LemanaCatalog.filter(i => i.category === this.currentCategory);

        items.forEach(item => {
            const isOwned = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes(item.id);
            const canAfford = Game.state.finances.rubles >= item.price;

            const card = document.createElement('div');
            card.className = `shop-card ${isOwned ? 'purchased' : ''}`;

            let btnHtml = '';
            if (isOwned) {
                btnHtml = `<button class="shop-buy-btn bought" disabled>✅ Установлено</button>`;
            } else if (!canAfford) {
                btnHtml = `<button class="shop-buy-btn unaffordable" onclick="LemanaEngine.buyItem('${item.id}')">Купить за ${item.price.toLocaleString('ru-RU')} ₽</button>`;
            } else {
                btnHtml = `<button class="shop-buy-btn" style="background:#ca8a04; border-color:#eab308; color:#fff;" onclick="LemanaEngine.buyItem('${item.id}')">🛠️ Купить с установкой</button>`;
            }

            card.innerHTML = `
                <div>
                    <div class="shop-card-top">
                        <div class="shop-item-icon-box" style="background:#422006; border-color:#854d0e;">${item.icon}</div>
                        <div class="shop-item-details">
                            <span class="shop-item-badge" style="background:rgba(234,179,8,0.15); color:#fde047; border-color:rgba(234,179,8,0.4);">${item.badge}</span>
                            <div class="shop-item-title">${item.title}</div>
                            <div class="shop-item-desc">${item.desc}</div>
                        </div>
                    </div>
                    <div class="shop-item-perk" style="border-color:#854d0e;">
                        <span>🏠</span> <span><strong>Ремонт:</strong> ${item.benefit}</span>
                    </div>
                </div>
                <div class="shop-card-bottom">
                    <div class="shop-item-price">${item.price.toLocaleString('ru-RU')} ₽</div>
                    <div>${btnHtml}</div>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    buyItem(itemId) {
        const item = LemanaCatalog.find(i => i.id === itemId);
        if (!item) return;

        if (Game.state.finances.rubles < item.price) {
            AudioEngine.playError();
            GameApp.showToast('Недостаточно средств', `Товар в Лемано Про стоит ${item.price.toLocaleString('ru-RU')} ₽.`, 'warning');
            return;
        }

        Game.state.finances.rubles -= item.price;
        AudioEngine.playBuy();

        if (!Game.state.inventory) Game.state.inventory = { items: [], consumables: { energyDrink: 2, coffeeBeans: 10 } };
        if (!Game.state.stats) Game.state.stats = { totalEarned: 48500, tasksCompleted: 0, serverIncidentsResolved: 0, itemsBought: 0, energyDrinksUsed: 0, coffeeMade: 0, daysPlayed: 1 };

        if (!Game.state.inventory.items.includes(item.id)) {
            Game.state.inventory.items.push(item.id);
        }
        Game.state.stats.itemsBought++;

        GameApp.showToast('🛠️ Лемано Про: Ремонт завершен!', `${item.title} доставлен и установлен в вашей квартире!`, 'success');

        if (Engine3D && Engine3D.scene) {
            Engine3D.buildLocation(Engine3D.currentLocation);
        }

        this.render();
        InventoryEngine.render();
        ProfileEngine.render();
        GameApp.updateHUD();
        SaveSystem.save();
    }
};

const ShopCatalog = [
    // 🖥️ Hardware & Workplace
    {
        id: 'item-keyboard',
        category: 'hardware',
        title: 'Механическая клавиатура Keychron Q1 Max (Gateron Red, RGB)',
        price: 14500,
        icon: '⌨️',
        badge: '-25% стресса',
        desc: 'Кастомная алюминиевая клавиатура с тактильными смазанными свитчами и шумоизоляцией. Истинное удовольствие от кодинга.',
        benefit: 'Снижает стресс при решении задач на 25%, активирует приятный механический звук кликов при наборе.'
    },
    {
        id: 'item-mouse',
        category: 'hardware',
        title: 'Беспроводная мышь Logitech MX Master 3S',
        price: 11900,
        icon: '🖱️',
        badge: '-10% усталости',
        desc: 'Эргономичная мышь с электромагнитным колесом прокрутки MagSpeed и тихими кликами.',
        benefit: 'Экономит энергию персонажа при работе за компьютером (-10% к расходу энергии).'
    },
    {
        id: 'item-headphones',
        category: 'hardware',
        title: 'Наушники Sony WH-1000XM5 с активным шумоподавлением',
        price: 32000,
        icon: '🎧',
        badge: '-40% стресса в офисе',
        desc: 'Топовое шумоподавление ANC. Спасает от шума вентиляторов серверной стойки и офисного гула в опенспейсе.',
        benefit: 'Защищает от стресса в шумных локациях (серверная, опенспейс, метро). Включает режим глубокого фокуса.'
    },
    {
        id: 'item-monitor',
        category: 'hardware',
        title: '4K Ultrawide монитор 34" LG UltraFine Curved Nano IPS',
        price: 58000,
        icon: '🖥️',
        badge: '+25% EXP к задачам',
        desc: 'Изогнутый широкий дисплей 21:9 с цветопередачей 98% DCI-P3 и подсветкой Ambilight.',
        benefit: 'Увеличивает получаемый опыт (EXP) за все решенные задачи на 25%! Отображается в 3D на столе.'
    },
    {
        id: 'item-chair',
        category: 'hardware',
        title: 'Эргономичное кресло Herman Miller Aeron Remastered',
        price: 95000,
        icon: '🪑',
        badge: 'Макс. здоровье',
        desc: 'Легендарное ортопедическое сетчатое кресло с поддержкой поясницы PostureFit SL.',
        benefit: 'Здоровая спина инженера: здоровье не падает во время работы, энергия расходуется на 30% медленнее.'
    },
    {
        id: 'item-macbook',
        category: 'hardware',
        title: 'Apple MacBook Pro 16" M3 Max (64 ГБ RAM, 1 ТБ SSD)',
        price: 340000,
        icon: '💻',
        badge: 'Флагман IT',
        desc: 'Ультимативная рабочая машина. Docker-контейнеры поднимаются мгновенно, моментальная компиляция.',
        benefit: 'Открывает доступ к элитным Highload и AI архитектурным задачам с максимальными бонусами.'
    },

    // ☕ Lifestyle & Comfort
    {
        id: 'item-coffee-machine',
        category: 'lifestyle',
        title: 'Кофемашина DeLonghi Magnifica S (Капучино & Эспрессо)',
        price: 39000,
        icon: '☕',
        badge: 'Домашняя кофейня',
        desc: 'Итальянская автоматическая кофемашина со встроенной кофемолкой. Устанавливается на кухне вашей квартиры.',
        benefit: 'Позволяет готовить домашний зерновой капучино (+50% энергии, -25% стресса) совершенно бесплатно.'
    },
    {
        id: 'item-robot-vacuum',
        category: 'lifestyle',
        title: 'Робот-пылесос Roborock S8 Pro Ultra со станцией очистки',
        price: 68000,
        icon: '🤖',
        badge: '+20% сон',
        desc: 'Умная сухая и влажная уборка квартиры по расписанию. Никакой пыли у системного блока.',
        benefit: 'Увеличивает восстанавливаемую энергию во время сна на 20% благодаря идеальной чистоте в квартире.'
    },
    {
        id: 'item-yandex-station',
        category: 'lifestyle',
        title: 'Яндекс Станция Дуо Макс с Алисой и Zigbee',
        price: 26900,
        icon: '📻',
        badge: 'Lo-Fi Музыка & Умный дом',
        desc: 'Умная колонка с экраном. Включает Lo-Fi стрим для программирования и управляет климатом.',
        benefit: 'Снижает накопление стресса в квартире на 30%.'
    },
    {
        id: 'item-energy-pack',
        category: 'consumable',
        title: 'Ящик энергетиков Adrenaline Rush / Red Bull (12 шт)',
        price: 2400,
        icon: '⚡',
        badge: 'Расходник (+6 банок)',
        desc: 'Холодные банки с таурином и кофеином в вашем инвентаре. Можно выпить в любой момент в 1 клик.',
        benefit: 'Добавляет 6 банок в инвентарь. Каждая банка мгновенно восстанавливает +50% энергии!'
    },
    {
        id: 'item-specialty-beans',
        category: 'consumable',
        title: 'Свежеобжаренный кофе в зёрнах Бразилия Серрадо (1 кг)',
        price: 2100,
        icon: '🫘',
        badge: 'Расходник (+15 порций)',
        desc: 'Фермерские зерна 100% арабики свежей обжарки с нотками шоколада для вашей кофемашины.',
        benefit: 'Пополняет запас зерен (+15 чашек премиального кофе).'
    },

    // 📚 Education & Skills
    {
        id: 'item-course-go',
        category: 'education',
        title: 'Интенсив "Highload разработка микросервисов на Go (Golang)"',
        price: 32000,
        icon: '🐹',
        badge: 'Навык Golang',
        desc: 'Глубокое погружение в горутины, каналы, HTTP/gRPC сервисы и оптимизацию аллокаций памяти.',
        benefit: 'Открывает навык "Golang" в резюме на hh.ru и вакансии с зарплатой от 240 000 ₽!'
    },
    {
        id: 'item-course-k8s',
        category: 'education',
        title: 'Практикум "Kubernetes, Helm, CI/CD & Cloud Infrastructure"',
        price: 42000,
        icon: '☸️',
        badge: 'Навык Kubernetes',
        desc: 'Развертывание кластеров, манифесты Pod/Deployment/Ingress, отказоустойчивость и мониторинг в Prometheus.',
        benefit: 'Открывает навык "Kubernetes" в резюме на hh.ru и Senior DevOps вакансии!'
    },
    {
        id: 'item-course-sysdesign',
        category: 'education',
        title: 'Курс "System Design & Распределённые Архитектуры 100k+ RPS"',
        price: 65000,
        icon: '🏛️',
        badge: 'Навык System Design',
        desc: 'Шардирование баз данных, CAP-теорема, консистентное хэширование, CQRS, Event-Driven архитектура.',
        benefit: 'Открывает навык "System Design" и квалификацию на позицию Lead Architect / CTO (до 460 000 ₽)!'
    },
    {
        id: 'item-gym-membership',
        category: 'education',
        title: 'Годовой безлимитный абонемент в фитнес-клуб World Class',
        price: 48000,
        icon: '🏋️',
        badge: '+Здоровье & Выносливость',
        desc: 'Бассейн, спа-зона, тренажерный зал с панорамным видом. Идеальная профилактика сидячего образа жизни.',
        benefit: 'Здоровье персонажа зафиксировано на высоком уровне (>95%), усталость накапливается в 2 раза медленнее.'
    }
];

const ShopEngine = {
    currentCategory: 'all',

    init() {
        this.render();
    },

    filterCategory(cat) {
        AudioEngine.playClick();
        this.currentCategory = cat;
        document.querySelectorAll('.shop-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.innerText.toLowerCase().includes(cat.toLowerCase()) || (cat === 'all' && btn.innerText.includes('Все')));
        });
        this.render();
    },

    render() {
        const grid = document.getElementById('shop-products-grid');
        const balanceDisplay = document.getElementById('shop-balance-display');
        if (balanceDisplay) {
            balanceDisplay.innerText = `${Game.state.finances.rubles.toLocaleString('ru-RU')} ₽`;
        }
        if (!grid) return;
        grid.innerHTML = '';

        const items = this.currentCategory === 'all' 
            ? ShopCatalog 
            : ShopCatalog.filter(i => i.category === this.currentCategory);

        items.forEach(item => {
            const isOwned = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes(item.id);
            const canAfford = Game.state.finances.rubles >= item.price;
            const isConsumable = item.category === 'consumable';

            const card = document.createElement('div');
            card.className = `shop-card ${isOwned && !isConsumable ? 'purchased' : ''}`;

            let btnHtml = '';
            if (isOwned && !isConsumable) {
                btnHtml = `<button class="shop-buy-btn bought" disabled>✅ Куплено</button>`;
            } else if (!canAfford) {
                btnHtml = `<button class="shop-buy-btn unaffordable" onclick="ShopEngine.buyItem('${item.id}')">Купить за ${item.price.toLocaleString('ru-RU')} ₽</button>`;
            } else {
                btnHtml = `<button class="shop-buy-btn" onclick="ShopEngine.buyItem('${item.id}')">🛒 Купить за ${item.price.toLocaleString('ru-RU')} ₽</button>`;
            }

            card.innerHTML = `
                <div>
                    <div class="shop-card-top">
                        <div class="shop-item-icon-box">${item.icon}</div>
                        <div class="shop-item-details">
                            <span class="shop-item-badge badge-benefit">${item.badge}</span>
                            <div class="shop-item-title">${item.title}</div>
                            <div class="shop-item-desc">${item.desc}</div>
                        </div>
                    </div>
                    <div class="shop-item-perk">
                        <span>✨</span> <span><strong>Бонус:</strong> ${item.benefit}</span>
                    </div>
                </div>
                <div class="shop-card-bottom">
                    <div class="shop-item-price">${item.price.toLocaleString('ru-RU')} ₽</div>
                    <div>${btnHtml}</div>
                </div>
            `;
            grid.appendChild(card);
        });
    },

    buyItem(itemId) {
        const item = ShopCatalog.find(i => i.id === itemId);
        if (!item) return;

        if (Game.state.finances.rubles < item.price) {
            AudioEngine.playError();
            GameApp.showToast('Недостаточно средств', `Для покупки требуется ${item.price.toLocaleString('ru-RU')} ₽. Закройте пару задач в спринте!`, 'warning');
            return;
        }

        // Deduct money
        Game.state.finances.rubles -= item.price;
        AudioEngine.playBuy();

        if (!Game.state.inventory) Game.state.inventory = { items: [], consumables: { energyDrink: 2, coffeeBeans: 10 } };
        if (!Game.state.stats) Game.state.stats = { totalEarned: 48500, tasksCompleted: 0, serverIncidentsResolved: 0, itemsBought: 0, energyDrinksUsed: 0, coffeeMade: 0, daysPlayed: 1 };

        Game.state.stats.itemsBought++;

        // Handle specific item logic
        if (item.id === 'item-energy-pack') {
            Game.state.inventory.consumables.energyDrink += 6;
            GameApp.showToast('📦 Заказ доставлен!', 'В ваш инвентарь добавлено 6 банок Red Bull / Adrenaline!', 'success');
        } else if (item.id === 'item-specialty-beans') {
            Game.state.inventory.consumables.coffeeBeans += 15;
            GameApp.showToast('📦 Заказ доставлен!', 'Запас свежих зерен пополнен (+15 порций кофе)!', 'success');
        } else {
            if (!Game.state.inventory.items.includes(item.id)) {
                Game.state.inventory.items.push(item.id);
            }

            // Handle course skills
            if (item.id === 'item-course-go') {
                if (!Game.state.career.mySkills.includes('golang')) {
                    Game.state.career.mySkills.push('golang');
                    const b = document.getElementById('skill-golang');
                    if (b) b.classList.add('active');
                }
                GameApp.showToast('🎓 Курс завершён!', 'Вы освоили Go (Golang)! Навык добавлен в резюме на hh.ru.', 'success');
            } else if (item.id === 'item-course-k8s') {
                if (!Game.state.career.mySkills.includes('k8s')) {
                    Game.state.career.mySkills.push('k8s');
                    const b = document.getElementById('skill-k8s');
                    if (b) b.classList.add('active');
                }
                GameApp.showToast('🎓 Практикум завершён!', 'Вы освоили Kubernetes & Cloud! Навык добавлен в резюме.', 'success');
            } else if (item.id === 'item-course-sysdesign') {
                if (!Game.state.career.mySkills.includes('sysdesign')) {
                    Game.state.career.mySkills.push('sysdesign');
                    const b = document.getElementById('skill-sysdesign');
                    if (b) b.classList.add('active');
                }
                GameApp.showToast('🎓 Квалификация повышена!', 'Вы освоили System Design & Highload Архитектуру!', 'success');
            } else {
                GameApp.showToast('🎉 Покупка оформлена!', `${item.title} успешно приобретен. Товар уже в вашей квартире!`, 'success');
            }

            // Rebuild 3D scene to show physical changes
            if (Engine3D && Engine3D.scene) {
                Engine3D.buildLocation(Engine3D.currentLocation);
            }
        }

        // Re-render UI
        HiringEngine.renderVacancies();
        this.render();
        InventoryEngine.render();
        ProfileEngine.render();
        GameApp.updateHUD();
        SaveSystem.save();
    },

    useConsumable(type) {
        if (!Game.state.inventory || !Game.state.inventory.consumables) return;

        if (type === 'energyDrink') {
            if (Game.state.inventory.consumables.energyDrink <= 0) {
                AudioEngine.playError();
                GameApp.showToast('Запас исчерпан', 'У вас закончились энергетики. Закажите ещё в Ozon IT-Маркете!', 'warning');
                return;
            }
            Game.state.inventory.consumables.energyDrink--;
            Game.state.stats.energyDrinksUsed++;
            AudioEngine.playDrink();
            Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + 50);
            Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 15);
            GameApp.showToast('⚡ Энергия на максимуме!', 'Банка выпита! +50% энергии, усталость как рукой сняло.', 'success');
            InventoryEngine.render();
            GameApp.updateHUD();
            SaveSystem.save();
        }
    }
};

/**
 * INVENTORY & GEAR ENGINE
 */
const InventoryEngine = {
    render() {
        const countEl = document.getElementById('inv-energy-count');
        if (countEl && Game.state.inventory && Game.state.inventory.consumables) {
            countEl.innerText = `Запас: ${Game.state.inventory.consumables.energyDrink} шт`;
        }

        const itemsGrid = document.getElementById('inv-items-grid');
        if (!itemsGrid) return;
        itemsGrid.innerHTML = '';

        const ownedIds = (Game.state.inventory && Game.state.inventory.items) || [];
        const ownedItems = ShopCatalog.filter(i => ownedIds.includes(i.id));

        if (ownedItems.length === 0) {
            itemsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: #64748b; background: #0f172a; border-radius: 12px; border: 1px dashed #334155;">
                    У вас пока нет купленных девайсов. Перейдите в <strong>Ozon IT-Маркет</strong> для апгрейда сетапа!
                </div>
            `;
        } else {
            ownedItems.forEach(item => {
                const card = document.createElement('div');
                card.className = 'inv-card';
                card.innerHTML = `
                    <div class="inv-icon-box">${item.icon}</div>
                    <div class="inv-info">
                        <div class="inv-title">${item.title}</div>
                        <div class="inv-benefit">✨ ${item.benefit}</div>
                        <span class="inv-status-pill">● Активно & Экипировано</span>
                    </div>
                `;
                itemsGrid.appendChild(card);
            });
        }

        // Render active buffs list
        const buffsList = document.getElementById('inv-buffs-list');
        if (buffsList) {
            const buffs = [];
            if (ownedIds.includes('item-keyboard')) buffs.push('⌨️ Keychron Q1 Max: -25% к стрессу при решении задач, мягкий щелчок клавиш.');
            if (ownedIds.includes('item-mouse')) buffs.push('🖱️ MX Master 3S: -10% к расходу энергии при кодинге.');
            if (ownedIds.includes('item-headphones')) buffs.push('🎧 Sony WH-1000XM5: -40% стресса в шумных локациях (серверная, опенспейс).');
            if (ownedIds.includes('item-monitor')) buffs.push('🖥️ 34" Ultrawide LG: +25% к получаемому EXP за закрытие задач!');
            if (ownedIds.includes('item-chair')) buffs.push('🪑 Herman Miller Aeron: Здоровье не падает при сидении, -30% к усталости.');
            if (ownedIds.includes('item-coffee-machine')) buffs.push('☕ DeLonghi Magnifica: Бесплатный капучино дома (+50% энергии).');
            if (ownedIds.includes('item-robot-vacuum')) buffs.push('🤖 Roborock S8: +20% к восстановлению сил во время ночного сна.');
            if (ownedIds.includes('item-gym-membership')) buffs.push('🏋️ World Class Gym: Здоровье зафиксировано на высоком уровне (>95%).');

            if (buffs.length === 0) {
                buffsList.innerHTML = `<span style="font-size:12px; color:#64748b;">Пассивные бонусы появятся после покупки девайсов в магазине.</span>`;
            } else {
                buffsList.innerHTML = buffs.map(b => `<div style="font-size:12px; color:#e2e8f0; margin-bottom:6px; line-height:1.4;">${b}</div>`).join('');
            }
        }
    }
};

/**
 * PROFILE & STATS ENGINE
 */
const ProfileEngine = {
    render() {
        const roleEl = document.getElementById('prof-role');
        const compEl = document.getElementById('prof-company');
        const salEl = document.getElementById('prof-salary');
        const expText = document.getElementById('prof-exp-text');
        const expBar = document.getElementById('prof-exp-bar');

        if (roleEl) roleEl.innerText = Game.state.career.title;
        if (compEl) compEl.innerText = `🏢 ${Game.state.career.company} • Санкт-Петербург`;
        if (salEl) salEl.innerText = `${(Game.state.finances.salary || 0).toLocaleString('ru-RU')} ₽`;

        const curExp = Game.state.career.experience || 0;
        const targetExp = Game.state.career.targetExp || 100;
        const pct = Math.min(100, Math.round((curExp / targetExp) * 100));

        if (expText) expText.innerText = `${curExp} / ${targetExp} EXP (${pct}%)`;
        if (expBar) expBar.style.width = `${pct}%`;

        // Update Stats
        const sEarned = document.getElementById('stat-earned');
        const sTasks = document.getElementById('stat-tasks');
        const sIncidents = document.getElementById('stat-incidents');
        const sItems = document.getElementById('stat-items');
        const sCoffees = document.getElementById('stat-coffees');
        const sDays = document.getElementById('stat-days');

        const stats = Game.state.stats || {};
        if (sEarned) sEarned.innerText = `${(stats.totalEarned || Game.state.finances.rubles).toLocaleString('ru-RU')} ₽`;
        if (sTasks) sTasks.innerText = stats.tasksCompleted || Game.state.career.completedTasksCount || 0;
        if (sIncidents) sIncidents.innerText = stats.serverIncidentsResolved || 0;
        if (sItems) sItems.innerText = stats.itemsBought || ((Game.state.inventory && Game.state.inventory.items) ? Game.state.inventory.items.length : 0);
        if (sCoffees) sCoffees.innerText = stats.coffeeMade || 0;
        if (sDays) sDays.innerText = stats.daysPlayed || 1;

        // Skills cloud
        const skillsList = document.getElementById('prof-skills-list');
        if (skillsList) {
            skillsList.innerHTML = '';
            const skillMap = {
                py: '🐍 Python',
                sql: '🗄️ PostgreSQL / SQL',
                git: '🌿 Git & GitHub',
                linux: '🐧 Linux & Bash',
                docker: '🐳 Docker',
                golang: '🐹 Go (Golang)',
                k8s: '☸️ Kubernetes',
                sysdesign: '🏛️ System Design'
            };
            (Game.state.career.mySkills || []).forEach(s => {
                const badge = document.createElement('span');
                badge.style.cssText = 'background:#1e293b; border:1px solid #3b82f6; color:#93c5fd; padding:4px 10px; border-radius:16px; font-size:12px; font-weight:600;';
                badge.innerText = skillMap[s] || s;
                skillsList.appendChild(badge);
            });
        }
    }
};

/**
 * SAVE / LOAD SYSTEM (LOCALSTORAGE)
 */
const SaveSystem = {
    SAVE_KEY: 'it_simulator_russia_save_v3',
    save() {
        try {
            const data = {
                vitals: Game.state.vitals,
                finances: Game.state.finances,
                career: Game.state.career,
                inventory: Game.state.inventory,
                stats: Game.state.stats,
                settings: Game.state.settings,
                time: Game.state.time,
                dayIndex: Game.state.dayIndex,
                location: Game.state.location,
                timestamp: Date.now()
            };
            localStorage.setItem(this.SAVE_KEY, JSON.stringify(data));
        } catch(e) {
            console.warn('LocalStorage save failed:', e);
        }
    },

    load() {
        try {
            let raw = null; try { raw = localStorage.getItem(this.SAVE_KEY); } catch (e) {}
            if (!raw) return false;
            const data = JSON.parse(raw);
            if (data) {
                if (data.vitals) Object.assign(Game.state.vitals, data.vitals);
                if (data.finances) Object.assign(Game.state.finances, data.finances);
                if (data.career) Object.assign(Game.state.career, data.career);
                if (data.inventory) Object.assign(Game.state.inventory, data.inventory);
                if (data.stats) Object.assign(Game.state.stats, data.stats);
                if (data.settings) Object.assign(Game.state.settings, data.settings);
                if (typeof data.time === 'number') Game.state.time = data.time;
                if (typeof data.dayIndex === 'number') Game.state.dayIndex = data.dayIndex;
                if (data.location) Game.state.location = data.location;
                return true;
            }
        } catch(e) {
            console.warn('LocalStorage load failed:', e);
        }
        return false;
    },

    manualSave() {
        AudioEngine.playSuccess();
        this.save();
        GameApp.showToast('💾 Прогресс сохранен', 'Все ваши достижения, баланс и купленные девайсы сохранены в браузере!', 'success');
    },

    reset() {
        UIExtras.confirm(
            'Сброс прогресса',
            'Вы уверены, что хотите удалить сохранение и начать карьеру заново?',
            () => {
                try { localStorage.removeItem(this.SAVE_KEY); } catch (e) {}
                location.reload();
            }
        );
    }
};


/**
 * RUSSIAN MULTI-BANKING & CREDIT SYSTEM
 */
const BankEngine = {
    activeCardId: 'tbank',
    totalDebt: 0,
    activeLoansCount: 0,

    cards: [
        {
            id: 'tbank',
            bankName: 'Т-Банк',
            tier: 'Black Metal',
            cssClass: 'card-tbank',
            number: '•••• 7742',
            holder: 'ALEXANDER NOVIKOV',
            system: 'МИР SUPREME',
            perk: '5% кешбэк на технику в ДНС и рестораны'
        },
        {
            id: 'sber',
            bankName: 'СберБанк',
            tier: 'СберПремьер',
            cssClass: 'card-sber',
            number: '•••• 9120',
            holder: 'ALEXANDER NOVIKOV',
            system: 'МИР',
            perk: 'Бонусы СберСпасибо до 10% и переводы по СБП'
        },
        {
            id: 'yandex',
            bankName: 'Яндекс Пэй',
            tier: 'Plus Card & Сплит',
            cssClass: 'card-yandex',
            number: '•••• 4410',
            holder: 'ALEXANDER NOVIKOV',
            system: 'МИР Пэй',
            perk: 'Баллы Яндекс Плюс x3 на Такси и Лавку, сплит 0-0-12'
        },
        {
            id: 'alfa',
            bankName: 'Альфа-Банк',
            tier: 'Alfa Only',
            cssClass: 'card-alfa',
            number: '•••• 5521',
            holder: 'ALEXANDER NOVIKOV',
            system: 'МИР',
            perk: '100 дней без % и бесплатная страховка в поездках'
        },
        {
            id: 'vtb',
            bankName: 'ВТБ',
            tier: 'Мультикарта Привилегия',
            cssClass: 'card-vtb',
            number: '•••• 3309',
            holder: 'ALEXANDER NOVIKOV',
            system: 'МИР',
            perk: 'Премиальное обслуживание и овердрафт'
        }
    ],

    init() {
        this.render();
    },

    selectCard(cardId) {
        AudioEngine.playClick();
        this.activeCardId = cardId;
        const card = this.cards.find(c => c.id === cardId);
        if (card) {
            GameApp.showToast('Активная карта изменена', `Основная карта списания: ${card.bankName} (${card.tier})`);
        }
        this.render();
    },

    takeLoan(amount, monthly) {
        AudioEngine.playBuy();
        Game.state.finances.rubles += amount;
        this.totalDebt += amount;
        this.activeLoansCount++;

        GameApp.showToast('💳 Кредит одобрен!', `На ваш счет зачислено +${amount.toLocaleString('ru-RU')} ₽! Ежемесячный платеж: ${monthly.toLocaleString('ru-RU')} ₽.`, 'success');
        this.render();
        GameApp.updateHUD();
        SaveSystem.save();
    },

    repayDebt() {
        if (this.totalDebt <= 0) {
            GameApp.showToast('Нет задолженности', 'У вас нет активных кредитов!');
            return;
        }
        if (Game.state.finances.rubles < this.totalDebt) {
            AudioEngine.playError();
            GameApp.showToast('Недостаточно средств', `Для полного закрытия долга требуется ${this.totalDebt.toLocaleString('ru-RU')} ₽.`, 'warning');
            return;
        }

        AudioEngine.playSuccess();
        Game.state.finances.rubles -= this.totalDebt;
        GameApp.showToast('🎉 Кредит полностью погашен!', `Выплачено ${this.totalDebt.toLocaleString('ru-RU')} ₽. Задолженность закрыта!`, 'success');
        this.totalDebt = 0;
        this.activeLoansCount = 0;
        this.render();
        GameApp.updateHUD();
        SaveSystem.save();
    },

    render() {
        const carousel = document.getElementById('bank-cards-carousel');
        if (!carousel) return;
        carousel.innerHTML = '';

        this.cards.forEach(c => {
            const isAct = c.id === this.activeCardId;
            const el = document.createElement('div');
            el.className = `russian-bank-card ${c.cssClass} ${isAct ? 'active' : ''}`;
            el.onclick = () => this.selectCard(c.id);
            el.innerHTML = `
                <div class="bank-card-top">
                    <span style="font-weight:900; font-size:15px; letter-spacing:0.5px;">${c.bankName}</span>
                    <span style="font-size:10px; font-weight:700; background:rgba(0,0,0,0.3); padding:2px 8px; border-radius:4px;">${c.tier}</span>
                </div>
                <div>
                    <div class="bank-chip-icon"></div>
                    <div class="bank-card-number">${c.number}</div>
                </div>
                <div class="bank-card-bottom">
                    <div>
                        <div style="font-size:9px; opacity:0.8;">ВЛАДЕЛЕЦ КАРТЫ</div>
                        <div style="font-size:11px; font-weight:700;">${c.holder}</div>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-size:11px; font-weight:900;">${c.system}</div>
                        ${isAct ? '<div style="font-size:9px; color:#4ade80;">● АКТИВНА</div>' : ''}
                    </div>
                </div>
            `;
            carousel.appendChild(el);
        });

        // Update summaries
        const actCard = this.cards.find(c => c.id === this.activeCardId) || this.cards[0];
        const cardNameEl = document.getElementById('active-card-name');
        if (cardNameEl) cardNameEl.innerText = `${actCard.bankName} ${actCard.tier} (${actCard.system})`;

        const debtEl = document.getElementById('bank-debt-display');
        if (debtEl) debtEl.innerText = `Текущий долг: ${this.totalDebt.toLocaleString('ru-RU')} ₽`;

        const loansCountEl = document.getElementById('bank-active-loans-count');
        if (loansCountEl) loansCountEl.innerText = `Активных кредитов: ${this.activeLoansCount}`;
    }
};


/**
 * AUTONOMOUS AI AUTO-DEV BOT (Copilot Agent)
 */
const AiDevBot = {
    isActive: false,
    intervalTimer: null,
    typingTimer: null,
    currentStep: 0,

    toggle() {
        if (this.isActive) {
            this.stop();
        } else {
            this.start();
        }
    },

    start() {
        this.isActive = true;
        AudioEngine.playNotification();
        const btn = document.getElementById('btn-ai-autodev');
        if (btn) {
            btn.classList.add('active');
            btn.innerText = '⏹️ Остановить ИИ-Бота';
        }
        const banner = document.getElementById('ai-agent-banner');
        if (banner) banner.style.display = 'flex';

        GameApp.showToast('🤖 AI Auto-Dev Bot запущен!', 'ИИ-агент приступает к автономному анализу и решению задач спринта.', 'info');
        this.processNextTask();
    },

    stop() {
        this.isActive = false;
        if (this.typingTimer) clearTimeout(this.typingTimer);
        if (this.intervalTimer) clearTimeout(this.intervalTimer);

        const btn = document.getElementById('btn-ai-autodev');
        if (btn) {
            btn.classList.remove('active');
            btn.innerText = '🤖 Запустить ИИ-Бота';
        }
        const banner = document.getElementById('ai-agent-banner');
        if (banner) banner.style.display = 'none';

        GameApp.showToast('⏹️ ИИ-Бот остановлен', 'Управление возвращено разработчику.');
    },

    setStatus(text) {
        const el = document.getElementById('ai-agent-action-text');
        if (el) el.innerText = text;
    },

    processNextTask() {
        if (!this.isActive) return;

        // Find next unfinished task
        const nextTask = Game.state.tasks.find(t => t.status !== 'done');
        if (!nextTask) {
            this.setStatus('Все задачи спринта выполнены!');
            GameApp.showToast('🎉 Спринт завершен!', 'ИИ-бот успешно закрыл все доступные задачи в репозитории!', 'success');
            this.stop();
            return;
        }

        // Switch to the task in IDE
        GameApp.selectTask(nextTask.id);
        this.setStatus(`[${nextTask.key}] 🧠 Анализ архитектуры и дефектов в ${nextTask.filename}...`);

        const term = document.getElementById('terminal-output');
        term.innerHTML = `<span class="info">[AI Core 4.5] Task loaded: ${nextTask.key} (${nextTask.filename})</span>\n` +
                         `<span class="info">Analyzing AST syntax tree... Identifying potential bugs...</span>\n`;

        this.intervalTimer = setTimeout(() => {
            if (!this.isActive) return;
            this.typeSolutionCode(nextTask);
        }, 1200);
    },

    typeSolutionCode(task) {
        if (!this.isActive) return;
        this.setStatus(`[${task.key}] ✍️ Генерация решения и автоисправление...`);
        const editor = document.getElementById('code-editor');
        const targetCode = (task.fixedCode || '').replace(/\\n/g, '\n');

        const term = document.getElementById('terminal-output');
        term.innerHTML += `<span class="info">[AI Core] Solution generated. Injecting patch into ${task.filename}...</span>\n`;

        let charIdx = 0;
        const total = targetCode.length;
        editor.value = '';

        const typeStep = () => {
            if (!this.isActive) return;
            // Type in rapid chunks
            const chunkSize = Math.floor(10 + Math.random() * 20);
            charIdx = Math.min(total, charIdx + chunkSize);
            editor.value = targetCode.slice(0, charIdx);
            AudioEngine.playKeyClick();

            if (charIdx < total) {
                this.typingTimer = setTimeout(typeStep, 60);
            } else {
                task.testsPassed = true;
                term.innerHTML += `<span class="pass">[AI Core] Patch applied successfully. Running validation test suite...</span>\n`;
                this.runAutomatedTests(task);
            }
        };
        typeStep();
    },

    runAutomatedTests(task) {
        if (!this.isActive) return;
        this.setStatus(`[${task.key}] 🧪 Выполнение автоматических тестов pytest...`);

        this.intervalTimer = setTimeout(() => {
            if (!this.isActive) return;
            GameApp.runTests();
            this.setStatus(`[${task.key}] 🚀 Тесты пройдены! Формирование PR и релиз в продакшен...`);

            this.intervalTimer = setTimeout(() => {
                if (!this.isActive) return;
                GameApp.commitTask();
                AudioEngine.playSuccess();
                this.setStatus(`[${task.key}] ✅ Задача закрыта! Вознаграждение получено.`);

                // Wait 2 seconds and move to next task
                this.intervalTimer = setTimeout(() => {
                    this.processNextTask();
                }, 2000);
            }, 1400);
        }, 1200);
    }
};


/**
 * SMARTPHONE SYSTEM (iPhone 16 Pro / Яндекс Телефон)
 */
const PhoneEngine = {
    isOpen: false,

    toggle() {
        this.isOpen = !this.isOpen;
        AudioEngine.playPhoneBeep();
        const p = document.getElementById('phone-overlay');
        if (p) {
            p.style.display = this.isOpen ? 'flex' : 'none';
        }
        if (this.isOpen) {
            this.updateClock();
            this.openApp('home');
        }
    },

    openApp(appId) {
        AudioEngine.playClick();
        ['home', 'taxi', 'smarthome', 'food'].forEach(a => {
            const el = document.getElementById('phone-app-' + a);
            if (el) el.style.display = 'none';
        });

        if (appId === 'market') {
            this.toggle();
            GameApp.openWorkstationWithApp('shop');
            return;
        } else if (appId === 'dns') {
            this.toggle();
            GameApp.openWorkstationWithApp('dns');
            return;
        } else if (appId === 'bank') {
            this.toggle();
            GameApp.openWorkstationWithApp('bank');
            return;
        } else if (appId === 'telegram') {
            this.toggle();
            GameApp.openWorkstationWithApp('chat');
            return;
        } else if (appId === 'health') {
            GameApp.showToast('Apple Health', `Пульс: 72 уд/мин • Сон: 8ч • Энергия: ${Game.state.vitals.energy}% • Стресс: ${Game.state.vitals.stress}%`, 'info');
            return;
        }

        const target = document.getElementById('phone-app-' + appId);
        if (target) target.style.display = 'flex';
    },

    updateClock() {
        const h = Math.floor(Game.state.time / 60).toString().padStart(2, '0');
        const m = (Game.state.time % 60).toString().padStart(2, '0');
        const el = document.getElementById('phone-clock');
        if (el) el.innerText = `${h}:${m}`;
    },

    callTaxi(dest, tariff, cost) {
        if (Game.state.location === dest) {
            GameApp.showToast('Вы уже на месте', 'Вы уже находитесь в этой локации!');
            return;
        }
        this.toggle();
        GameApp.travelTo(dest, tariff, cost, tariff.includes('business') ? 20 : 25);
    }
};

const ServerTerminal = {
    history: [],
    historyIndex: -1,
    activeIncidentId: 'srv-1',
    serverTasks: [
        {
            id: 'srv-1',
            key: 'SRV-01',
            title: 'Упал Gunicorn/Nginx бэкенда (502 Bad Gateway)',
            desc: 'Веб-сервер Nginx возвращает 502. Процесс gunicorn завершился со сбоем.',
            status: 'firing', // firing or resolved
            reward: 12000,
            exp: 55,
            expectedCmd: 'systemctl restart gunicorn',
            hint: 'Выполните команду: systemctl restart gunicorn (или systemctl restart nginx)',
            check: (cmd) => cmd.includes('systemctl restart gunicorn') || cmd.includes('systemctl start gunicorn')
        },
        {
            id: 'srv-2',
            key: 'SRV-02',
            title: 'Утечка памяти и 100% CPU процессом leak_worker (PID 4120)',
            desc: 'Фоновый воркер вошел в бесконечный цикл. Нагрузка на все ядра 100%.',
            status: 'firing',
            reward: 14000,
            exp: 60,
            expectedCmd: 'kill -9 4120',
            hint: 'Найдите зависший процесс через top или ps aux и завершите его: kill -9 4120',
            check: (cmd) => cmd.includes('kill -9 4120') || cmd.includes('kill 4120')
        },
        {
            id: 'srv-3',
            key: 'SRV-03',
            title: 'Переполнение дискового пространства (/var/log забит на 100%)',
            desc: 'Диск sda1 заполнен на 100%. Сервисы не могут писать временные файлы.',
            status: 'firing',
            reward: 11000,
            exp: 50,
            expectedCmd: 'rm -f /var/log/syslog.old',
            hint: 'Очистите лог: rm -f /var/log/syslog.old или truncate -s 0 /var/log/syslog',
            check: (cmd) => cmd.includes('rm ') || cmd.includes('truncate') || cmd.includes('clean')
        },
        {
            id: 'srv-4',
            key: 'SRV-04',
            title: 'Упал Docker контейнер базы данных postgres-db',
            desc: 'Контейнер БД перешел в статус Exited (1) из-за нехватки shared memory.',
            status: 'firing',
            reward: 15000,
            exp: 65,
            expectedCmd: 'docker restart postgres-db',
            hint: 'Перезапустите упавший контейнер: docker restart postgres-db',
            check: (cmd) => cmd.includes('docker restart postgres') || cmd.includes('docker start postgres')
        }
    ],

    startGame() {
        const overlay = document.getElementById('start-overlay');
        if (overlay) overlay.style.display = 'none';
        PlayerController.isStarted = true;
        try {
            AudioEngine.init();
        } catch(e) {}
        try {
            const canvas = document.getElementById('game-canvas');
            try { if (canvas && canvas.requestPointerLock) canvas.requestPointerLock(); } catch (e) {}
        } catch(e) {}
        this.showToast('Симуляция запущена', 'Вы в игре! Используйте WASD для ходьбы и [E] для взаимодействия.');
    },

    init() {
        const input = document.getElementById('terminal-input');
        if (!input) return;

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = input.value.trim();
                input.value = '';
                if (cmd) {
                    this.history.push(cmd);
                    this.historyIndex = this.history.length;
                    this.executeCommand(cmd);
                }
            } else if (e.key === 'ArrowUp') {
                if (this.historyIndex > 0) {
                    this.historyIndex--;
                    input.value = this.history[this.historyIndex] || '';
                }
            } else if (e.key === 'ArrowDown') {
                if (this.historyIndex < this.history.length - 1) {
                    this.historyIndex++;
                    input.value = this.history[this.historyIndex] || '';
                } else {
                    this.historyIndex = this.history.length;
                    input.value = '';
                }
            }
        });
    },

    open() {
        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'none';
        document.getElementById('domestic-modal').style.display = 'none';
        document.getElementById('server-terminal-window').style.display = 'flex';

        this.renderTasksList();
        const screen = document.getElementById('terminal-screen');
        if (!screen.innerHTML) {
            screen.innerHTML = `<span class="out-info">Linux srv-core-01.dc.aura.ru 5.15.0-89-generic #99-Ubuntu SMP x86_64</span>\\n` +
                               `<span class="out-ok">Welcome to AuraCloud Datacenter Server Console (Rack #4)</span>\\n` +
                               `Система мониторинга зафиксировала 4 аварийных инцидента.\\n` +
                               `Введите <span class="out-info">help</span> для списка команд или выберите инцидент слева.\\n\\n`;
        }
        document.getElementById('terminal-input').focus();
    },

    renderTasksList() {
        const list = document.getElementById('server-tasks-list');
        list.innerHTML = '';
        this.serverTasks.forEach(task => {
            const card = document.createElement('div');
            card.className = `server-task-card ${task.id === this.activeIncidentId ? 'active' : ''} ${task.status === 'resolved' ? 'done' : ''}`;
            card.onclick = () => this.selectIncident(task.id);
            card.innerHTML = `
                <div class="server-task-header">
                    <span style="font-weight:700; color:#38bdf8;">${task.key}</span>
                    <span class="server-badge ${task.status === 'resolved' ? 'badge-fixed' : 'badge-alert'}">
                        ${task.status === 'resolved' ? 'РЕШЕНО' : 'АВАРИЯ'}
                    </span>
                </div>
                <div class="server-task-title">${task.title}</div>
                <div class="server-task-desc">${task.desc}</div>
                <div style="font-size:10px; color:#4ade80; margin-top:4px;">+${task.reward} ₽ • +${task.exp} EXP</div>
            `;
            list.appendChild(card);
        });
    },

    selectIncident(id) {
        this.activeIncidentId = id;
        this.renderTasksList();
        const task = this.serverTasks.find(t => t.id === id);
        if (task) {
            this.printOutput(`\\n<span class="out-info">--- Выбран инцидент [${task.key}]: ${task.title} ---</span>\\n` +
                             `Подсказка: ${task.hint}\\n`);
        }
    },

    printOutput(text) {
        const screen = document.getElementById('terminal-screen');
        screen.innerHTML += text + '\\n';
        screen.scrollTop = screen.scrollHeight;
    },

    execQuick(cmd) {
        this.executeCommand(cmd);
    },

    runAutoFix() {
        const task = this.serverTasks.find(t => t.id === this.activeIncidentId);
        if (!task) return;
        this.executeCommand(task.expectedCmd);
    },

    executeCommand(cmd) {
        AudioEngine.playClick();
        this.printOutput(`<span class="prompt-user">root@srv-core-01</span>:<span class="prompt-host">~#</span> ${cmd}`);

        const clean = cmd.trim().toLowerCase();

        // 1. Check for Active Incident Resolution
        const task = this.serverTasks.find(t => t.id === this.activeIncidentId);
        if (task && task.status === 'firing' && task.check(clean)) {
            task.status = 'resolved';
            AudioEngine.playSuccess();
            Game.state.finances.rubles += task.reward;
            let expGained = task.exp;
        // Bonus EXP from Ultrawide 34" Monitor (+25%)
        if (Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('item-monitor')) {
            expGained = Math.round(expGained * 1.25);
        }
        Game.state.career.experience += expGained;
        if (!Game.state.stats) Game.state.stats = { totalEarned: 48500, tasksCompleted: 0, serverIncidentsResolved: 0, itemsBought: 0, energyDrinksUsed: 0, coffeeMade: 0, daysPlayed: 1 };
        Game.state.stats.tasksCompleted++;
        Game.state.stats.totalEarned += task.rewardRub;

        // Keychron keyboard stress reduction
        if (Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('item-keyboard')) {
            Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 6);
        }
            GameApp.updateHUD();
            this.renderTasksList();

            this.printOutput(`\\n<span class="out-ok">[OK] Команда успешно выполнена!</span>\\n` +
                             `<span class="out-ok">🎉 Инцидент ${task.key} ликвидирован! Сервис восстановлен.</span>\\n` +
                             `<span class="out-ok">Вам начислена премия: +${task.reward} ₽ и +${task.exp} опыта DevOps.</span>\\n`);
            GameApp.showToast('Инцидент устранен!', `${task.key} решен. Начислено +${task.reward} ₽.`, 'success');
            return;
        }

        // 2. Built-in Linux Commands
        if (clean === 'help' || clean === '?') {
            this.printOutput(`Доступные команды:\\n` +
                             `  systemctl status/restart [service]   - управление системными службами\\n` +
                             `  docker ps / docker restart [name]    - управление контейнерами\\n` +
                             `  top / htop / ps aux                  - мониторинг процессов и памяти\\n` +
                             `  kill -9 [PID]                        - завершение зависшего процесса\\n` +
                             `  df -h                                - проверка свободного места на дисках\\n` +
                             `  rm -f [file]                         - удаление переполненных файлов логов\\n` +
                             `  uptime, free -m, whoami, clear       - служебная информация\\n` +
                             `  autofix                              - автоустранение активной аварии\\n`);
        } else if (clean === 'clear') {
            document.getElementById('terminal-screen').innerHTML = '';
        } else if (clean === 'df -h') {
            this.printOutput(`Filesystem      Size  Used Avail Use% Mounted on\\n` +
                             `/dev/sda1        80G   79G  1.0G  99% /\\n` +
                             `/dev/nvme0n1    400G  120G  280G  30% /data\\n` +
                             `<span class="out-warn">ВНИМАНИЕ: Корневой раздел /dev/sda1 заполнен на 99%!</span>`);
        } else if (clean.startsWith('top') || clean === 'ps aux' || clean === 'ps') {
            this.printOutput(`PID  USER     PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND\\n` +
                             `<span class="out-err">4120 root     20   0 2480120 1.2g   4820 R 100.0  38.2  42:15.12 leak_worker.py</span>\\n` +
                             ` 890 www-data 20   0  124800  28400  1200 S   4.2   1.1   0:14.22 nginx: worker\\n` +
                             `1204 postgres 20   0  482000 180000 120000 S   2.1   4.5   1:02.10 postgres: writer\\n` +
                             `   1 root     20   0  168200  12040   8200 S   0.0   0.4   0:04.18 /sbin/init\\n` +
                             `<span class="out-warn">Обнаружен процесс 4120 с потреблением CPU 100%! Завершите его: kill -9 4120</span>`);
        } else if (clean === 'docker ps' || clean === 'docker ps -a') {
            this.printOutput(`CONTAINER ID   IMAGE                 COMMAND                  STATUS                       NAMES\\n` +
                             `<span class="out-err">a8f9b1c20e11   postgres:15-alpine    "docker-entrypoint.s…"   Exited (1) 14 minutes ago    postgres-db</span>\\n` +
                             `c3d4e5f60a22   redis:7-alpine        "docker-entrypoint.s…"   Up 4 hours (healthy)         redis-cache\\n` +
                             `e7f8a9b01c33   grafana/grafana:9.4   "/run.sh"                Up 4 hours                   grafana-metrics\\n` +
                             `<span class="out-warn">Контейнер postgres-db упал! Перезапустите: docker restart postgres-db</span>`);
        } else if (clean.startsWith('systemctl status')) {
            const svc = clean.split(' ')[2] || 'service';
            if (svc === 'gunicorn') {
                this.printOutput(`● gunicorn.service - AuraCore Web WSGI Server\\n` +
                                 `     Loaded: loaded (/etc/systemd/system/gunicorn.service; enabled)\\n` +
                                 `     <span class="out-err">Active: failed (Result: exit-code)</span> since Mon 2026-10-05 09:12:04 MSK\\n` +
                                 `    Process: 2810 ExecStart=/usr/local/bin/gunicorn (code=exited, status=1/FAILURE)\\n` +
                                 `   Main PID: 2810 (code=exited, status=1/FAILURE)\\n` +
                                 `<span class="out-warn">Служба упала! Перезапустите: systemctl restart gunicorn</span>`);
            } else {
                this.printOutput(`● ${svc}.service\\n     Active: <span class="out-ok">active (running)</span> since 08:00:00 MSK`);
            }
        } else if (clean === 'whoami') {
            this.printOutput(`root`);
        } else if (clean === 'uptime') {
            this.printOutput(` 11:34:02 up 142 days,  3:18,  2 users,  load average: 8.42, 6.18, 4.02`);
        } else if (clean === 'free -m' || clean === 'free') {
            this.printOutput(`               total        used        free      shared  buff/cache   available\\n` +
                             `Mem:           32140       28410        1240        1200        2490        2490\\n` +
                             `Swap:           8192        4020        4172`);
        } else if (clean === 'autofix') {
            this.runAutoFix();
        } else {
            this.printOutput(`bash: ${cmd}: команда не найдена. Введите 'help' для справки.`);
        }
    }
};

const GameApp = {
    startGame() {
        const overlay = document.getElementById('start-overlay');
        if (overlay) overlay.style.display = 'none';
        PlayerController.isStarted = true;
        try {
            AudioEngine.init();
        } catch(e) {}
        try {
            const canvas = document.getElementById('game-canvas');
            try { if (canvas && canvas.requestPointerLock) canvas.requestPointerLock(); } catch (e) {}
        } catch(e) {}
        this.showToast('Симуляция запущена', 'Вы в игре! Используйте WASD для ходьбы и [E] для взаимодействия.');
    },

    init() {
        Engine3D.init();
        HiringEngine.init();
        ServerTerminal.init();
        PlayerController.init();
        this.updateHUD();
        this.populateIDE();
        this.populateBoard();
        this.renderChatMessages();

        // Mechanical keyboard typing sound hook
        const editor = document.getElementById('code-editor');
        if (editor) {
            editor.addEventListener('keydown', (e) => {
                if (e.key !== 'Control' && e.key !== 'Alt' && e.key !== 'Shift') {
                    AudioEngine.playKeyClick();
                }
            });
        }

        // Load Save State on boot
        SaveSystem.load();
        ShopEngine.init();
        DnsEngine.init();
        LemanaEngine.init();
        BankEngine.init();
        DnsEngine.init();
        LemanaEngine.init();
        InventoryEngine.render();
        ProfileEngine.render();

        // Autosave every 15 seconds
        setInterval(() => {
            SaveSystem.save();
        }, 15000);

        // Game loop tick (1 real sec = 1 game min)
        setInterval(() => {
            this.gameTick();
        }, 1200);

        let prevTime = performance.now();
        const animate = () => {
            requestAnimationFrame(animate);
            const time = performance.now();
            const delta = (time - prevTime) / 1000;
            prevTime = time;

            PlayerController.update(delta);
            if (Engine3D.isFallback2D) {
                Engine3D.renderFallback2D();
            } else if (Engine3D.renderer && Engine3D.scene && Engine3D.camera) {
                Engine3D.renderer.render(Engine3D.scene, Engine3D.camera);
            }
        };
        animate();

        this.showToast('Добро пожаловать в симуляцию', 'Вы — Junior Backend разработчик. Осмотрите квартиру и отправляйтесь на работу или сядьте за ПК.');
    },

    gameTick() {
        Game.state.time += 1;
        if (Game.state.time >= 24 * 60) {
            Game.state.time = 0;
            Game.state.dayIndex = (Game.state.dayIndex + 1) % 7;
            this.showToast('Новый день', `Наступил ${Game.state.days[Game.state.dayIndex]}.`);
        }

        if (Math.random() < 0.15) {
            Game.state.vitals.hunger = Math.max(0, Game.state.vitals.hunger - 1);
            Game.state.vitals.energy = Math.max(0, Game.state.vitals.energy - 1);
        }

        this.updateHUD();
    },

    generateDailyTasks() {
        // Check job application progression
        if (!Game.state.career.isEmployed && Game.state.career.appliedVacancy) {
            if (Game.state.career.appliedVacancy.status === 'applied') {
                Game.state.career.appliedVacancy.status = 'invited';
                HiringEngine.updateStatusPill();
                HiringEngine.renderVacancies();
                this.showToast('🔔 Приглашение на собеседование!', 'Тимлид Артём рассмотрел резюме и ждёт вас в БЦ "Сенатор" (переговорка "Байкал")!', 'success');
            }
        }

        const day = Game.state.days[Game.state.dayIndex];
        AudioEngine.playNotification();

        // 1. Reset finished tasks or add dynamic fresh pool
        const freshTaskPool = [
            {
                id: 'task-dyn-' + Date.now(),
                key: 'INC-' + Math.floor(100 + Math.random() * 900),
                title: 'Оптимизация кэширования профилей в Redis (' + day + ')',
                type: 'feat',
                status: 'todo',
                points: 3,
                rewardRub: 9000,
                exp: 45,
                filename: 'cache_service.py',
                hint: 'Добавьте TTL кэша при записи: r.set(key, val, ex=3600)',
                brokenCode: '# CACHE FIX\\ndef save_profile(key, val):\\n    # ОШИБКА: нет TTL\\n    r.set(key, val)',
                fixedCode: '# CACHE FIX (FIXED)\\ndef save_profile(key, val):\\n    r.set(key, val, ex=3600)',
                testSnippet: 'assert r.ttl(key) > 0'
            },
            {
                id: 'task-dyn2-' + Date.now(),
                key: 'SEC-' + Math.floor(100 + Math.random() * 900),
                title: 'Санитизация входящих параметров от SQL инъекций',
                type: 'bug',
                status: 'todo',
                points: 2,
                rewardRub: 8000,
                exp: 40,
                filename: 'query_builder.py',
                hint: 'Используйте параметризованный запрос $1 вместо конкатенации строк.',
                brokenCode: '# SQL FIX\\ndef find_user(name):\\n    return db.query(f"SELECT * FROM users WHERE name = \'{name}\'")',
                fixedCode: '# SQL FIX (FIXED)\\ndef find_user(name):\\n    return db.query("SELECT * FROM users WHERE name = $1", name)',
                testSnippet: "assert find_user('admin\' OR 1=1--') is not None"
            }
        ];

        // Add 2 fresh tasks to active tasks list
        freshTaskPool.forEach(t => Game.state.tasks.unshift(t));
        this.populateIDE();
        this.populateBoard();

        // Refresh Server Incidents
        ServerTerminal.serverTasks.forEach(t => {
            if (Math.random() > 0.4) t.status = 'firing';
        });
        if (document.getElementById('server-tasks-list')) {
            ServerTerminal.renderTasksList();
        }

        // Add new morning message in Matterchat
        Game.state.chatMessages.backend.push({
            sender: 'Артем Савельев',
            role: 'Team Lead',
            time: '08:30',
            text: `Доброе утро, команда! Сегодня ${day}. Проверьте доску задач и загляните в серверную, если придут алерты от SRE.`
        });
        this.renderChatMessages();

        this.showToast('📅 Новый рабочий день!', `Наступил ${day}. Добавлены свежие задачи и инциденты на серверах.`, 'info');
    },


    updateHUD() {
        const hours = Math.floor(Game.state.time / 60).toString().padStart(2, '0');
        const minutes = (Game.state.time % 60).toString().padStart(2, '0');
        document.getElementById('hud-clock').innerText = `${hours}:${minutes}`;
        PhoneEngine.updateClock();
        document.getElementById('hud-day').innerText = Game.state.days[Game.state.dayIndex];

        let locName = 'Квартира (Девяткино / Мурино)';
        if (Game.state.location === 'office') locName = 'БЦ "Сенатор" • IT Офис';
        else if (Game.state.location === 'server_room') locName = '🏢 Серверная стойка #4 (Data Center)';
        document.getElementById('hud-location-text').innerText = locName;

        document.getElementById('val-energy').innerText = `${Game.state.vitals.energy}%`;
        document.getElementById('bar-energy').style.width = `${Game.state.vitals.energy}%`;

        document.getElementById('val-hunger').innerText = `${Game.state.vitals.hunger}%`;
        document.getElementById('bar-hunger').style.width = `${Game.state.vitals.hunger}%`;

        document.getElementById('val-stress').innerText = `${Game.state.vitals.stress}%`;
        document.getElementById('bar-stress').style.width = `${Game.state.vitals.stress}%`;

        document.getElementById('val-health').innerText = `${Game.state.vitals.health}%`;
        document.getElementById('bar-health').style.width = `${Game.state.vitals.health}%`;

        document.getElementById('hud-money').innerText = `${Game.state.finances.rubles.toLocaleString('ru-RU')} ₽`;
        document.getElementById('bank-card-balance').innerText = `${Game.state.finances.rubles.toLocaleString('ru-RU')} ₽`;
        document.getElementById('hud-grade').innerText = Game.state.career.title;

        // EXP Bar on HUD
        const curExp = Game.state.career.experience || 0;
        const targetExp = Game.state.career.targetExp || 100;
        const expPct = Math.min(100, Math.round((curExp / targetExp) * 100));
        const expValEl = document.getElementById('hud-exp-val');
        const expBarEl = document.getElementById('hud-exp-bar');
        if (expValEl) expValEl.innerText = `${curExp} / ${targetExp} (${expPct}%)`;
        if (expBarEl) expBarEl.style.width = `${expPct}%`;

        // Update Shop Balance
        const shopBal = document.getElementById('shop-balance-display');
        if (shopBal) shopBal.innerText = `${Game.state.finances.rubles.toLocaleString('ru-RU')} ₽`;
        const dnsBal = document.getElementById('dns-balance-display');
        if (dnsBal) dnsBal.innerText = `${Game.state.finances.rubles.toLocaleString('ru-RU')} ₽`;
        const lemanaBal = document.getElementById('lemana-balance-display');
        if (lemanaBal) lemanaBal.innerText = `${Game.state.finances.rubles.toLocaleString('ru-RU')} ₽`;
    },

    showToast(title, body, type = 'info') {
        AudioEngine.playNotification();
        const center = document.getElementById('notification-center');
        const toast = document.createElement('div');
        toast.className = `toast-msg ${type}`;
        toast.innerHTML = `
            <div class="toast-title">
                <span>${title}</span>
                <span style="font-size:10px; color:#64748b;">сейчас</span>
            </div>
            <div class="toast-body">${body}</div>
        `;
        center.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.4s ease';
            setTimeout(() => { if (typeof toast.remove === 'function') toast.remove(); else if (toast.parentNode) toast.parentNode.removeChild(toast); }, 400);
        }, 5000);
    },

    closeModal() {
        document.getElementById('interactive-overlay').style.display = 'none';
        document.getElementById('os-window').style.display = 'none';
        document.getElementById('domestic-modal').style.display = 'none';
        if (document.getElementById('server-terminal-window')) {
            document.getElementById('server-terminal-window').style.display = 'none';
        }
        document.getElementById('game-canvas').requestPointerLock();
    },

    openWorkstationWithApp(appId) {
        this.openWorkstation();
        if (appId) this.switchApp(appId);
    },

    openWorkstation() {
        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'flex';
        document.getElementById('domestic-modal').style.display = 'none';
        if (!Game.state.career.isEmployed) {
            this.switchApp('hh');
        } else {
            this.switchApp('ide');
        }
    },

    switchApp(appId) {
        document.querySelectorAll('.app-view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.os-tab-btn').forEach(b => b.classList.remove('active'));

        document.getElementById(`app-${appId}`).classList.add('active');
        document.getElementById(`tab-btn-${appId}`).classList.add('active');

        if (appId === 'chat') {
            document.getElementById('chat-tab-unread').style.display = 'none';
        }
    },

    populateIDE() {
        const list = document.getElementById('ide-task-list');
        list.innerHTML = '';
        Game.state.tasks.forEach(task => {
            const item = document.createElement('div');
            item.className = `task-item ${task.id === Game.state.currentActiveTaskId ? 'active' : ''} ${task.status === 'done' ? 'done' : ''}`;
            const badgeClass = task.type === 'bug' ? 'badge-bug' : task.type === 'feat' ? 'badge-feat' : 'badge-refactor';
            item.innerHTML = `
                <span class="task-badge ${badgeClass}">${task.key}</span>
                <div class="task-title">${task.title}</div>
                <div class="task-reward">
                    <span>+${task.rewardRub} ₽</span>
                    <span>${task.status === 'done' ? '✅ Смержено' : `${task.points} SP`}</span>
                </div>
            `;
            item.onclick = () => this.selectTask(task.id);
            list.appendChild(item);
        });

        this.loadTaskCode(Game.state.currentActiveTaskId);
    },

    selectTask(taskId) {
        Game.state.currentActiveTaskId = taskId;
        this.populateIDE();
        this.loadTaskCode(taskId);
    },

    toggleHint() {
        AudioEngine.playClick();
        const banner = document.getElementById('ide-hint-banner');
        if (banner) {
            banner.style.display = banner.style.display === 'none' ? 'block' : 'none';
        }
    },


    checkTaskSolved(task, code) {
        if (!task) return false;
        if (task.testsPassed) return true;

        const cleanUser = (code || '').replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
        const cleanFixed = (task.fixedCode || '').replace(/\\n/g, '\n').replace(/\s+/g, ' ').trim();
        const cleanBroken = (task.brokenCode || '').replace(/\\n/g, '\n').replace(/\s+/g, ' ').trim();

        if (cleanUser === cleanFixed) return true;

        // Task-specific rule verification
        if (task.key === 'START-101' || task.filename === 'settings.py') {
            return code.includes('DEBUG = False') && (code.includes('8080') || code.includes('PORT = 8080'));
        }
        if (task.key === 'CALC-102' || task.filename === 'pricing.py') {
            return code.includes('price - discount');
        }
        if (task.key === 'AUTH-103' || task.filename === 'auth.py') {
            return code.includes('len(password) >= 8') || code.includes('len(password) > 7');
        }
        if (task.key === 'FIX-104' || task.filename === 'connection_pool.py') {
            return code.includes('async with self.pool.acquire') || code.includes('finally:');
        }
        if (task.key === 'FEAT-202' || task.filename === 'payment_service.py') {
            return code.includes('nx=True') || (code.includes('idempotency_key') && code.includes('DUPLICATE_IGNORED'));
        }
        if (task.key === 'PERF-88' || task.filename === 'transaction_report.py') {
            return code.includes('IN (') || code.includes('defaultdict') || code.includes('all_orders');
        }
        if (task.filename === 'query_builder.py' || (task.key && task.key.startsWith('SEC'))) {
            return code.includes('$1') || code.includes('?') || code.includes('%s') || code.includes('name,') || code.includes('$1", name');
        }
        if (task.filename === 'cache_service.py' || (task.key && task.key.startsWith('INC'))) {
            return code.includes('ex=') || code.includes('ttl=') || code.includes('3600');
        }
        if (task.key === 'GO-301' || task.filename === 'rate_limiter.go') {
            return code.includes('tokens <= 0') || code.includes('tokens < 1');
        }
        if (task.key === 'K8S-401' || task.filename === 'deployment.yaml') {
            return code.includes('replicas: 3') || code.includes('readinessProbe');
        }
        if (task.key === 'SYS-501' || task.filename === 'sharding_router.py') {
            return code.includes('crc32') || code.includes('% len(self.shards)');
        }

        if (cleanUser !== cleanBroken && (cleanUser.includes('FIXED') || cleanUser.length >= cleanBroken.length * 0.7)) {
            return true;
        }
        return false;
    },

    autoFixCode() {
        AudioEngine.playSuccess();
        const task = Game.state.tasks.find(t => t.id === Game.state.currentActiveTaskId);
        if (!task) return;
        const editor = document.getElementById('code-editor');
        editor.value = (task.fixedCode || '').replace(/\\n/g, '\n');
        task.testsPassed = true;
        this.showToast('🪄 Решение вставлено', 'Код обновлен и тесты пройдены! Нажмите "🚀 Git Commit & PR".', 'success');

        const pill = document.getElementById('test-status-pill');
        if (pill) pill.innerHTML = '<span style="color:#4ade80">● Tests Passed</span>';

        const terminal = document.getElementById('terminal-output');
        terminal.innerHTML = `<span class="info">$ pytest tests/test_${task.filename} -v</span>\n` +
                             `<span class="pass">PASSED: tests/test_${task.filename}::test_logic</span>\n` +
                             `<span class="pass">PASSED: tests/test_${task.filename}::test_edge_cases</span>\n\n` +
                             `<span class="pass">== 2 passed in 0.12s ==</span>\n\n` +
                             `<span class="pass">🎉 [AutoFix] Решение применено! Тесты пройдены. Нажмите "🚀 Git Commit & PR" для сдачи задачи.</span>`;
        this.updateHUD();
    },

    loadTaskCode(taskId) {
        const task = Game.state.tasks.find(t => t.id === taskId);
        if (!task) return;

        document.getElementById('ide-file-name').innerText = `📄 ${task.filename}`;
        const hintEl = document.getElementById('ide-hint-text');
        if (hintEl) hintEl.innerText = task.hint || 'Внимательно изучите код и комментарии к нему.';
        const editor = document.getElementById('code-editor');
        const rawCode = task.status === 'done' ? task.fixedCode : task.brokenCode;
        editor.value = (rawCode || '').replace(/\\n/g, '\n');

        const pill = document.getElementById('test-status-pill');
        if (pill) {
            pill.innerHTML = task.status === 'done' ? '<span style="color:#4ade80">● Merged</span>' : 'Ready';
        }

        const terminal = document.getElementById('terminal-output');
        terminal.innerHTML = `<span class="info">$ git checkout -b feat/${task.key.toLowerCase()}</span>\nФайл: ${task.filename}\nНажмите "Запустить PyTest" или "🪄 Вставить решение"...`;
    },

    runTests() {
        AudioEngine.playClick();
        const task = Game.state.tasks.find(t => t.id === Game.state.currentActiveTaskId);
        if (!task) return;
        const editor = document.getElementById('code-editor');
        const code = editor.value;

        const terminal = document.getElementById('terminal-output');
        terminal.innerHTML = `<span class="info">$ pytest tests/test_${task.filename} -v</span>\nЗапуск тестового набора [====================] 100%\n`;

        const isSolved = this.checkTaskSolved(task, code);

        if (isSolved) {
            task.testsPassed = true;
            AudioEngine.playSuccess();
            terminal.innerHTML += `\n<span class="pass">PASSED: tests/test_${task.filename}::test_logic</span>\n` +
                                  `<span class="pass">PASSED: tests/test_${task.filename}::test_edge_cases</span>\n\n` +
                                  `<span class="pass">== 2 passed in 0.18s ==</span>\n\n` +
                                  `Тесты пройдены! Нажмите "🚀 Git Commit & PR" для отправки в релиз.`;
            const pill = document.getElementById('test-status-pill');
            if (pill) pill.innerHTML = '<span style="color:#4ade80">● Tests Passed</span>';
        } else {
            task.testsPassed = false;
            terminal.innerHTML += `\n<span class="fail">FAILED: tests/test_${task.filename}::test_logic</span>\n` +
                                  `<span class="fail">AssertionError: Дефект в коде не устранен!</span>\n` +
                                  `Подсказка: ${task.hint || 'Проверьте логику'}\n\n` +
                                  `<span class="fail">== 1 failed in 0.12s ==</span>\n\n` +
                                  `<span class="info">💡 Вы можете нажать "🪄 Вставить решение", чтобы исправить код автоматически.</span>`;
            const pill = document.getElementById('test-status-pill');
            if (pill) pill.innerHTML = '<span style="color:#f87171">● Tests Failed</span>';
            Game.state.vitals.stress = Math.min(100, Game.state.vitals.stress + 2);
        }
        this.updateHUD();
    },

    commitTask() {
        const task = Game.state.tasks.find(t => t.id === Game.state.currentActiveTaskId);
        if (!task) return;
        const editor = document.getElementById('code-editor');
        const code = editor.value;

        if (task.status === 'done') {
            GameApp.showToast('Уже готово', 'Эта задача уже смержена в ветку main!', 'info');
            return;
        }

        const isSolved = this.checkTaskSolved(task, code);

        if (!isSolved) {
            GameApp.showToast('Тесты не пройдены', 'Нельзя отправить PR с падающими тестами! Нажмите «🪄 Вставить решение» или исправьте ошибку.', 'warn');
            return;
        }

        AudioEngine.playSuccess();
        task.status = 'done';
        task.testsPassed = true;
        Game.state.finances.rubles += task.rewardRub;
        let expGained = task.exp;
        // Bonus EXP from Ultrawide 34" Monitor (+25%)
        if (Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('item-monitor')) {
            expGained = Math.round(expGained * 1.25);
        }
        Game.state.career.experience += expGained;
        if (!Game.state.stats) Game.state.stats = { totalEarned: 48500, tasksCompleted: 0, serverIncidentsResolved: 0, itemsBought: 0, energyDrinksUsed: 0, coffeeMade: 0, daysPlayed: 1 };
        Game.state.stats.tasksCompleted++;
        Game.state.stats.totalEarned += task.rewardRub;

        // Keychron keyboard stress reduction
        if (Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('item-keyboard')) {
            Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 6);
        }
        Game.state.career.completedTasksCount += 1;
        Game.state.vitals.energy = Math.max(10, Game.state.vitals.energy - 12);
        Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 6);

        // Multi-tier Career Progression
        const exp = Game.state.career.experience;
        if (exp >= 1500 && !Game.state.career.title.includes('Lead')) {
            Game.state.career.title = 'Principal / Lead System Architect';
            Game.state.finances.salary = 460000;
            Game.state.career.targetExp = 3000;
            this.showToast('👑 ВЕРШИНА КАРЬЕРЫ!', 'Поздравляем! Вы назначены Lead System Architect! Оклад: 460 000 ₽.', 'success');
        } else if (exp >= 700 && !Game.state.career.title.includes('Senior') && !Game.state.career.title.includes('Lead')) {
            Game.state.career.title = 'Senior Highload Developer';
            Game.state.finances.salary = 330000;
            Game.state.career.targetExp = 1500;
            this.showToast('🚀 ПОВЫШЕНИЕ!', 'Вы повышены до Senior Highload Developer! Оклад: 330 000 ₽.', 'success');
        } else if (exp >= 300 && (Game.state.career.title.includes('Junior') || Game.state.career.title.includes('Trainee'))) {
            Game.state.career.title = 'Middle Backend Developer';
            Game.state.finances.salary = 190000;
            Game.state.career.targetExp = 700;
            this.showToast('🚀 ПОВЫШЕНИЕ!', 'Поздравляем! Вы повышены до Middle Backend Developer. Оклад: 190 000 ₽!', 'success');
        } else if (exp >= 100 && Game.state.career.title.includes('Безработный')) {
            Game.state.career.title = 'Junior Backend Developer';
            Game.state.finances.salary = 95000;
            Game.state.career.targetExp = 300;
            this.showToast('🎉 ПЕРВАЯ РАБОТА!', 'Вы приняты на должность Junior Backend Developer. Оклад: 95 000 ₽!', 'success');
        } else {
            this.showToast('PR Смержен!', `Задача ${task.key} закрыта. Получено +${task.rewardRub} ₽ и +${task.exp} опыта.`, 'success');
        }

        this.populateIDE();
        this.populateBoard();
        this.updateHUD();
    },

    populateBoard() {
        const todoEl = document.getElementById('board-todo-list');
        const progressEl = document.getElementById('board-progress-list');
        const doneEl = document.getElementById('board-done-list');

        todoEl.innerHTML = '';
        progressEl.innerHTML = '';
        doneEl.innerHTML = '';

        Game.state.tasks.forEach(t => {
            const card = document.createElement('div');
            card.style.cssText = 'background:#1e293b; padding:10px; border-radius:6px; border:1px solid #334155; font-size:12px;';
            card.innerHTML = `<strong>${t.key}</strong>: ${t.title}<br><span style="color:#94a3b8">${t.points} SP</span>`;

            if (t.status === 'done') {
                doneEl.appendChild(card);
            } else if (t.id === Game.state.currentActiveTaskId) {
                progressEl.appendChild(card);
            } else {
                todoEl.appendChild(card);
            }
        });
    },

    selectChannel(chId) {
        Game.state.currentChatChannel = chId;
        document.querySelectorAll('.chat-channels .channel-btn').forEach(b => b.classList.remove('active'));
        this.renderChatMessages();
    },

    renderChatMessages() {
        const container = document.getElementById('chat-messages-container');
        container.innerHTML = '';
        const msgs = Game.state.chatMessages[Game.state.currentChatChannel] || [];

        msgs.forEach(m => {
            const bubble = document.createElement('div');
            bubble.className = `chat-bubble ${m.sender === 'Вы' ? 'mine' : ''}`;
            bubble.innerHTML = `
                <div class="chat-sender-line">
                    <span class="sender-name">${m.sender}</span>
                    <span class="sender-role">${m.role}</span>
                    <span class="msg-time">${m.time}</span>
                </div>
                <div class="msg-content">${m.text}</div>
            `;
            container.appendChild(bubble);
        });
        container.scrollTop = container.scrollHeight;

        const replies = document.getElementById('chat-replies-container');
        replies.innerHTML = '';

        if (Game.state.currentChatChannel === 'lead') {
            const opt1 = document.createElement('button');
            opt1.className = 'quick-reply-btn';
            opt1.innerText = '💬 "Артем, привет! Работаю над утечкой коннектов в connection pool, сегодня сдам PR."';
            opt1.onclick = () => this.sendChatMessage('lead', opt1.innerText, 'Отлично, держи в курсе. Не забудь тесты прогнать!');
            replies.appendChild(opt1);
        } else if (Game.state.currentChatChannel === 'pm') {
            const opt2 = document.createElement('button');
            opt2.className = 'quick-reply-btn';
            opt2.innerText = '💬 "Ольга, уже реализую Redis идемпотентность для СБП. К вечеру будет в тестировании."';
            opt2.onclick = () => this.sendChatMessage('pm', opt2.innerText, 'Супер, спасибо! Бизнес будет очень доволен.');
            replies.appendChild(opt2);
        } else {
            const opt3 = document.createElement('button');
            opt3.className = 'quick-reply-btn';
            opt3.innerText = '💬 "Всем привет! Беру задачу из спринта в работу."';
            opt3.onclick = () => this.sendChatMessage(Game.state.currentChatChannel, opt3.innerText);
            replies.appendChild(opt3);
        }
    },

    sendChatMessage(channel, myText, autoReply) {
        AudioEngine.playClick();
        const cleanText = myText.replace('💬 ', '').replace(/"/g, '');
        const hours = Math.floor(Game.state.time / 60).toString().padStart(2, '0');
        const minutes = (Game.state.time % 60).toString().padStart(2, '0');

        Game.state.chatMessages[channel].push({
            sender: 'Вы',
            role: 'Junior Dev',
            time: `${hours}:${minutes}`,
            text: cleanText
        });

        this.renderChatMessages();

        if (autoReply) {
            setTimeout(() => {
                AudioEngine.playNotification();
                Game.state.chatMessages[channel].push({
                    sender: channel === 'lead' ? 'Артем Савельев' : 'Ольга Корнеева',
                    role: channel === 'lead' ? 'Team Lead' : 'Product Manager',
                    time: `${hours}:${minutes}`,
                    text: autoReply
                });
                this.renderChatMessages();
            }, 800);
        }
    },

    openBedDialog() {
        const modal = document.getElementById('domestic-modal');
        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'none';
        modal.style.display = 'flex';

        document.getElementById('dom-title').innerText = '🛏️ Кровать и отдых';
        document.getElementById('dom-desc').innerText = 'Качественный сон восстанавливает энергию и снимает рабочий стресс. Переработки без сна ведут к снижению фокуса и ошибкам в коде.';

        const opts = document.getElementById('dom-options');
        const hasFloating = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bed-floating');
        const hasAskonaMat = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bed-askona');

        opts.innerHTML = `
            ${(hasFloating || hasAskonaMat) ? `
            <div class="action-option-btn" onclick="GameApp.doSleep(7)" style="border-color:#eab308; background:rgba(234, 179, 8, 0.15);">
                <div class="action-opt-left">
                    <div class="action-opt-title" style="color:#fde047;">👑 Сон на King Size кровати с анатомическим матрасом Askona (7 часов)</div>
                    <div class="action-opt-details">Энергия: +100% (Максимум!) • Здоровье: +25% • Стресс: -100% (Полный релакс)</div>
                </div>
                <div class="action-opt-cost" style="color:#fde047;">Люкс</div>
            </div>` : ''}
            <div class="action-option-btn" onclick="GameApp.doSleep(8)">
                <div class="action-opt-left">
                    <div class="action-opt-title">Полноценный ночной сон (8 часов)</div>
                    <div class="action-opt-details">Энергия: +80% • Стресс: -35% • Время: перемотка на 8 часов</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doSleep(1)">
                <div class="action-opt-left">
                    <div class="action-opt-title">Быстрый дневной сон (1 час)</div>
                    <div class="action-opt-details">Энергия: +20% • Стресс: -10% • Время: перемотка на 1 час</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>
        `;
    },

    doSleep(hours) {
        AudioEngine.playSuccess();
        this.fadeTransition(() => {
            Game.state.time += hours * 60;
            Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + (hours === 8 ? 80 : 20));
            Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - (hours === 8 ? 35 : 10));
            Game.state.vitals.hunger = Math.max(0, Game.state.vitals.hunger - hours * 4);
            this.updateHUD();
            this.closeModal();
            this.showToast('Вы отдохнули', `Сон завершен. Вы чувствуете прилив сил!`);
                if (hours >= 8) GameApp.generateDailyTasks();
        });
    },

    
    openBathroomDialog(fixtureType) {
        const modal = document.getElementById('domestic-modal');
        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'none';
        modal.style.display = 'flex';

        document.getElementById('dom-title').innerText = '🚿 Санузел: Ванная комната и туалет';
        document.getElementById('dom-desc').innerText = 'Гигиенические процедуры, снятие мышечного напряжения и восстановление бодрости:';

        const opts = document.getElementById('dom-options');
        const hasGrohe = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bath-shower');
        const hasMirror = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bath-mirror');

        opts.innerHTML = `
            <div class="action-option-btn" onclick="GameApp.doBathroomAction('shower')">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚿 Принять горячий тропический душ ${hasGrohe ? '(Grohe Rainshower)' : ''}</div>
                    <div class="action-opt-details">Здоровье: +${hasGrohe ? '35' : '25'}% • Стресс: -${hasGrohe ? '45' : '35'}% • Бодрость: +10% энергии</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doBathroomAction('bath')">
                <div class="action-opt-left">
                    <div class="action-opt-title">🛁 Набрать горячую ванну с пеной (30 минут релакса)</div>
                    <div class="action-opt-details">Здоровье: +30% • Стресс: -50% • Глубокое расслабление мышц</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doBathroomAction('sink')">
                <div class="action-opt-left">
                    <div class="action-opt-title">🪞 Умыться ледяной водой и почистить зубы ${hasMirror ? '(Smart LED Mirror)' : ''}</div>
                    <div class="action-opt-details">Энергия: +${hasMirror ? '25' : '20'}% • Стресс: -10% • Мгновенный заряд бодрости</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doBathroomAction('toilet')">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚽 Посетить туалет</div>
                    <div class="action-opt-details">Естественная гигиеническая потребность • Здоровье: +5% • Стресс: -5%</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>
        `;
    },

    doBathroomAction(type) {
        if (type === 'shower' || type === 'bath') {
            AudioEngine.playWater();
            const hasGrohe = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bath-shower');
            Game.state.vitals.health = Math.min(100, Game.state.vitals.health + (hasGrohe ? 35 : 25));
            Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - (hasGrohe ? 45 : 35));
            Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + 10);
            Game.state.time += type === 'bath' ? 30 : 15;
            this.showToast('Водные процедуры', 'Горячая вода смыла усталость и напряжение мышц!', 'success');
        } else if (type === 'sink') {
            AudioEngine.playWater();
            const hasMirror = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('lemana-bath-mirror');
            Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + (hasMirror ? 25 : 20));
            Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 10);
            Game.state.time += 5;
            this.showToast('Бодрость у раковины', 'Ледяная вода освежила лицо, голова ясная!', 'success');
        } else if (type === 'toilet') {
            AudioEngine.playFlush();
            Game.state.vitals.health = Math.min(100, Game.state.vitals.health + 5);
            Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 5);
            Game.state.time += 5;
            this.showToast('Санузел', 'Гигиенический перерыв завершен.');
        }
        this.updateHUD();
        this.closeModal();
        SaveSystem.save();
    },
    openKitchenDialog() {
        const modal = document.getElementById('domestic-modal');
        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'none';
        modal.style.display = 'flex';

        document.getElementById('dom-title').innerText = '🍳 Кухонный гарнитур & Кулинария';
        document.getElementById('dom-desc').innerText = 'Полноценная современная кухня: готовьте сытные домашние блюда на плите или сварите свежий кофе:';

        const opts = document.getElementById('dom-options');
        const hasCoffee = Game.state.inventory && Game.state.inventory.items && Game.state.inventory.items.includes('item-coffee-machine');

        opts.innerHTML = `
            <div class="action-option-btn" onclick="GameApp.doCook('breakfast', 50, 25, 10)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🍳 Приготовить домашний завтрак (яичница с беконом, тосты, сыр)</div>
                    <div class="action-opt-details">Сытость: +50% • Энергия: +25% • Стресс: -10% • Время: 15 мин</div>
                </div>
                <div class="action-opt-cost">Дома</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doCook('soup', 65, 30, 20)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🍲 Сварить сытный домашний суп / борщ со сметаной и зеленью</div>
                    <div class="action-opt-details">Сытость: +65% • Здоровье: +30% • Максимальная польза • Время: 35 мин</div>
                </div>
                <div class="action-opt-cost">Дома</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doCook('pelmeni', 35, 10, 10)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🥟 Сварить пельмени со сливочным маслом и перцем</div>
                    <div class="action-opt-details">Сытость: +35% • Энергия: +10% • Быстрый обед программиста • Время: 10 мин</div>
                </div>
                <div class="action-opt-cost">Дома</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doEat('delivery', 650, 60, 25)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🥡 Заказать доставку «Яндекс Лавка / Самокат» (Поке и Рамен)</div>
                    <div class="action-opt-details">Сытость: +60% • Энергия: +25% • Горячая еда курьером за 15 минут</div>
                </div>
                <div class="action-opt-cost">-650 ₽</div>
            </div>
            ${hasCoffee ? `
            <div class="action-option-btn" onclick="GameApp.doHomeGourmetCoffee()" style="border-color:#38bdf8; background:rgba(2, 132, 199, 0.15);">
                <div class="action-opt-left">
                    <div class="action-opt-title" style="color:#38bdf8;">☕ Сварить двойной капучино на DeLonghi Magnifica S</div>
                    <div class="action-opt-details">Зерна 100% арабики, густая молочная пенка • Энергия: +50% • Стресс: -25%</div>
                </div>
                <div class="action-opt-cost" style="color:#38bdf8;">Бесплатно</div>
            </div>` : `
            <div class="action-option-btn" onclick="GameApp.doDrinkTea()">
                <div class="action-opt-left">
                    <div class="action-opt-title">🍵 Заварить чайник крепкого листового чая с лимоном</div>
                    <div class="action-opt-details">Энергия: +15% • Стресс: -10% • Согревает</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>`}
        `;
    },

        doEat(type, cost, hungerGain, energyGain) {
        if (Game.state.finances.rubles < cost) {
            AudioEngine.playError();
            this.showToast('Недостаточно средств', 'Недостаточно денег на балансе карты для заказа доставки!', 'warning');
            return;
        }
        AudioEngine.playBuy();
        Game.state.finances.rubles -= cost;
        Game.state.vitals.hunger = Math.min(100, Game.state.vitals.hunger + hungerGain);
        Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + energyGain);
        Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 10);
        Game.state.time += 15;
        this.updateHUD();
        this.closeModal();
        this.showToast('🥡 Доставка прибыла!', `Курьер доставил горячий заказ за 15 минут. Сытость: +${hungerGain}%, Энергия: +${energyGain}%.`, 'success');
        SaveSystem.save();
    },

    doCook(dish, hungerGain, energyGain, timeMin) {
        AudioEngine.playSizzle();
        Game.state.vitals.hunger = Math.min(100, Game.state.vitals.hunger + hungerGain);
        Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + energyGain);
        Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 10);
        Game.state.time += timeMin;
        this.updateHUD();
        this.closeModal();
        this.showToast('Приятного аппетита!', 'Домашнее блюдо приготовлено на кухне. Сытость и силы на высоте!', 'success');
        SaveSystem.save();
    },
    doDrinkTea() {
        AudioEngine.playKettle();
        Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + 15);
        Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 10);
        this.updateHUD();
        this.closeModal();
        this.showToast('Чай готов', 'Горячий чай согревает и снимает напряжение.');
    },

    
    openCommuteDialog() {
        const modal = document.getElementById('domestic-modal');
        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'none';
        modal.style.display = 'flex';

        const career = Game.state.career;
        const opts = document.getElementById('dom-options');

        if (!career.isEmployed) {
            document.getElementById('dom-title').innerText = '🚪 Выход из квартиры';
            const isInvited = career.appliedVacancy && career.appliedVacancy.status === 'invited';

            if (isInvited) {
                document.getElementById('dom-desc').innerText = 'Вам пришло приглашение на собеседование в БЦ "Сенатор"! Выберите транспорт, чтобы поехать в офис компании на встречу с тимлидом.';
                opts.innerHTML = `
                    <div class="action-option-btn" onclick="GameApp.travelTo('office', 'metro', 57, 45)">
                        <div class="action-opt-left">
                            <div class="action-opt-title">🚇 Поехать на метро в БЦ "Сенатор"</div>
                            <div class="action-opt-details">Время: ~45 мин • Стоимость: 57 ₽ • Карта "Тройка / Подорожник"</div>
                        </div>
                        <div class="action-opt-cost">-57 ₽</div>
                    </div>
                    <div class="action-option-btn" onclick="GameApp.travelTo('office', 'taxi_comfort', 690, 25)">
                        <div class="action-opt-left">
                            <div class="action-opt-title">🚕 Яндекс Go «Комфорт+» (Geely Atlas / Chery Tiggo)</div>
                            <div class="action-opt-details">Время: ~25 мин • Без толкучки, настроиться на собеседование (-15% стресса)</div>
                        </div>
                        <div class="action-opt-cost">-690 ₽</div>
                    </div>
                    <div class="action-option-btn" onclick="GameApp.travelTo('office', 'taxi_business', 1450, 20)">
                        <div class="action-opt-left">
                            <div class="action-opt-title">👑 Яндекс Go «Бизнес / Ultima» (Mercedes E-Class)</div>
                            <div class="action-opt-details">Время: ~20 мин • Премиальный комфорт, идеальный настрой (-35% стресса, +10% энергии)</div>
                        </div>
                        <div class="action-opt-cost">-1 450 ₽</div>
                    </div>
                `;
            } else {
                document.getElementById('dom-desc').innerText = 'Вы пока безработный. Чтобы устроиться, сядьте за домашний ПК [E], откройте вкладку "hh.ru" и откликнитесь на вакансию стажёра!';
                opts.innerHTML = `
                    <div class="action-option-btn" onclick="GameApp.closeModal()">
                        <div class="action-opt-left">
                            <div class="action-opt-title">Остаться дома и искать работу на hh.ru</div>
                            <div class="action-opt-details">Сядьте за рабочий стол и отправьте отклик</div>
                        </div>
                    </div>
                `;
            }
            return;
        }

        document.getElementById('dom-title').innerText = '🚇 Поездка на работу в БЦ "Сенатор"';
        document.getElementById('dom-desc').innerText = 'Выберите транспорт, чтобы добраться до офиса IT-компании AuraCloud Solutions:';

        opts.innerHTML = `
            <div class="action-option-btn" onclick="GameApp.travelTo('office', 'metro', 57, 45)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚇 Поехать на Метро (Карта «Тройка / Подорожник»)</div>
                    <div class="action-opt-details">Время: ~45 мин • Стоимость: 57 ₽ • В час пик небольшая усталость (-8 энергии)</div>
                </div>
                <div class="action-opt-cost">-57 ₽</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.travelTo('office', 'taxi_economy', 390, 32)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚕 Яндекс Go «Эконом» (Lada Vesta / Solaris)</div>
                    <div class="action-opt-details">Время: ~32 мин • Быстрая и недорогая поездка без пересадок</div>
                </div>
                <div class="action-opt-cost">-390 ₽</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.travelTo('office', 'taxi_comfort', 690, 25)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚕 Яндекс Go «Комфорт+» (Chery Tiggo 7 / Geely Atlas)</div>
                    <div class="action-opt-details">Время: ~25 мин • Просторный салон, тишина, климат-контроль (Стресс: -15%)</div>
                </div>
                <div class="action-opt-cost">-690 ₽</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.travelTo('office', 'taxi_business', 1450, 20)">
                <div class="action-opt-left">
                    <div class="action-opt-title">👑 Яндекс Go «Бизнес / Ultima» (Mercedes E-Class / Hongqi H9)</div>
                    <div class="action-opt-details">Время: ~20 мин • Премиальный седан, вода Tassay, джаз (Стресс: -35%, Энергия: +10%)</div>
                </div>
                <div class="action-opt-cost">-1 450 ₽</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.travelTo('office', 'carshare', 440, 24)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚗 Каршеринг «Ситидрайв / Делимобиль» (Haval Jolion)</div>
                    <div class="action-opt-details">Время: ~24 мин • Прокатиться за рулём по утреннему городу (+5% бодрости)</div>
                </div>
                <div class="action-opt-cost">-440 ₽</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.travelTo('office', 'remote', 0, 0)">
                <div class="action-opt-left">
                    <div class="action-opt-title">💻 Остаться на удаленке дома</div>
                    <div class="action-opt-details">Работать весь день за домашним сетапом</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>
        `;
    },

    openLeaveOfficeDialog() {
        const modal = document.getElementById('domestic-modal');
        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'none';
        modal.style.display = 'flex';

        document.getElementById('dom-title').innerText = '🏢 Завершение рабочего дня в офисе';
        document.getElementById('dom-desc').innerText = 'Рабочий день завершён! Выберите тариф такси или транспорт для возвращения домой в квартиру:';

        const opts = document.getElementById('dom-options');
        opts.innerHTML = `
            <div class="action-option-btn" onclick="GameApp.travelTo('apartment', 'metro', 57, 45)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚇 Поехать домой на Метро (Карта «Тройка / Подорожник»)</div>
                    <div class="action-opt-details">Время: ~45 мин • Стоимость: 57 ₽ • В час пик легкая усталость (-8 энергии)</div>
                </div>
                <div class="action-opt-cost">-57 ₽</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.travelTo('apartment', 'taxi_economy', 390, 32)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚕 Яндекс Go «Эконом» (Lada Vesta / Solaris)</div>
                    <div class="action-opt-details">Время: ~32 мин • Быстрая и недорогая поездка домой</div>
                </div>
                <div class="action-opt-cost">-390 ₽</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.travelTo('apartment', 'taxi_comfort', 690, 25)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚕 Яндекс Go «Комфорт+» (Chery Tiggo 7 / Geely Atlas)</div>
                    <div class="action-opt-details">Время: ~25 мин • Чистый просторный салон, климат, тишина (Стресс: -15%)</div>
                </div>
                <div class="action-opt-cost">-690 ₽</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.travelTo('apartment', 'taxi_business', 1450, 20)">
                <div class="action-opt-left">
                    <div class="action-opt-title">👑 Яндекс Go «Бизнес / Ultima» (Mercedes E-Class / Hongqi H9)</div>
                    <div class="action-opt-details">Время: ~20 мин • Премиальный седан, вода Tassay, джаз (Стресс: -35%, Энергия: +10%)</div>
                </div>
                <div class="action-opt-cost">-1 450 ₽</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.travelTo('apartment', 'carshare', 440, 24)">
                <div class="action-opt-left">
                    <div class="action-opt-title">🚗 Каршеринг «Ситидрайв / Делимобиль» (Haval Jolion)</div>
                    <div class="action-opt-details">Время: ~24 мин • Прокатиться за рулём по вечернему городу (+5% бодрости)</div>
                </div>
                <div class="action-opt-cost">-440 ₽</div>
            </div>
        `;
    },
travelTo(dest, method, cost, durationMin) {
        if (Game.state.finances.rubles < cost) {
            GameApp.showToast('Недостаточно средств', 'На карте не хватает денег на проезд.', 'error');
            return;
        }

        AudioEngine.playSuccess();
        this.fadeTransition(() => {
            Game.state.finances.rubles -= cost;
            Game.state.time += durationMin;
            Game.state.location = dest;

            if (method === 'metro') {
                Game.state.vitals.energy = Math.max(10, Game.state.vitals.energy - 8);
            } else if (method === 'taxi_comfort') {
                Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 15);
            } else if (method === 'taxi_business') {
                Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 35);
                Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + 10);
            } else if (method === 'carshare') {
                Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + 5);
            }

            Engine3D.buildLocation(dest);
            this.updateHUD();
            this.closeModal();

            const locText = dest === 'office' ? 'офис компании' : 'квартиру';
            this.showToast('Перемещение завершено', `Вы прибыли в ${locText}.`);
        });
    },

    fadeTransition(callback) {
        const fade = document.getElementById('fade-screen');
        fade.classList.add('active');
        setTimeout(() => {
            callback();
            setTimeout(() => {
                fade.classList.remove('active');
            }, 300);
        }, 600);
    },

    openMeetingDialog() {
        if (!Game.state.career.isEmployed) {
            InterviewEngine.start();
            return;
        }

        const modal = document.getElementById('domestic-modal');
        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'none';
        modal.style.display = 'flex';

        document.getElementById('dom-title').innerText = '👥 Daily Standup в переговорке "Байкал"';
        document.getElementById('dom-desc').innerText = 'Тимлид Артем: "Коллеги, начинаем синхронизацию. Кто что вчера сделал, какие планы на сегодня и есть ли блокеры?"';

        const opts = document.getElementById('dom-options');
        opts.innerHTML = `
            <div class="action-option-btn" onclick="GameApp.doStandupChoice(1)">
                <div class="action-opt-left">
                    <div class="action-opt-title">"Вчера локализовал утечку коннектов в connection pool, сегодня пишу фикс и тесты."</div>
                    <div class="action-opt-details">Репутация в команде: +5 • Профессиональный статус</div>
                </div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doStandupChoice(2)">
                <div class="action-opt-left">
                    <div class="action-opt-title">"Есть блокер: жду ответа от Дениса по упавшим интеграционным тестам."</div>
                    <div class="action-opt-details">Тимлид поможет оперативно решить блокер</div>
                </div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doStandupChoice(3)">
                <div class="action-opt-left">
                    <div class="action-opt-title">"Помогал стажеру настроить окружение Docker и поднять PostgreSQL."</div>
                    <div class="action-opt-details">Уважение коллег: +10</div>
                </div>
            </div>
        `;
    },

    doStandupChoice(choice) {
        AudioEngine.playSuccess();
        Game.state.career.reputation += choice === 3 ? 10 : 5;
        Game.state.time += 20;
        this.updateHUD();
        this.closeModal();
        this.showToast('Дейли завершен', 'Тимлид: "Отлично, зафиксировали. Всем хорошего продуктивного дня!"', 'success');
    },

    openCoffeeDialog() {
        const modal = document.getElementById('domestic-modal');
        document.getElementById('interactive-overlay').style.display = 'flex';
        document.getElementById('os-window').style.display = 'none';
        modal.style.display = 'flex';

        document.getElementById('dom-title').innerText = '☕ Офисный кофе-поинт';
        document.getElementById('dom-desc').innerText = 'Профессиональная кофемашина и кулер с водой. Место для отдыха и неформального общения с коллегами.';

        const opts = document.getElementById('dom-options');
        opts.innerHTML = `
            <div class="action-option-btn" onclick="GameApp.doOfficeCoffee('espresso')">
                <div class="action-opt-left">
                    <div class="action-opt-title">Сварить двойной Эспрессо</div>
                    <div class="action-opt-details">Энергия: +25% • Небольшой рост пульса/стресса (+5%)</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>
            <div class="action-option-btn" onclick="GameApp.doOfficeCoffee('water')">
                <div class="action-opt-left">
                    <div class="action-opt-title">Попить прохладной воды и поболтать у кулера</div>
                    <div class="action-opt-details">Стресс: -15% • Здоровье: +5%</div>
                </div>
                <div class="action-opt-cost">Бесплатно</div>
            </div>
        `;
    },

    doOfficeCoffee(type) {
        AudioEngine.playKettle();
        if (type === 'espresso') {
            Game.state.vitals.energy = Math.min(100, Game.state.vitals.energy + 25);
            Game.state.vitals.stress = Math.min(100, Game.state.vitals.stress + 5);
            this.showToast('Кофе выпит', 'Энергия восстановлена, можно снова кодить!');
        } else {
            Game.state.vitals.stress = Math.max(0, Game.state.vitals.stress - 15);
            Game.state.vitals.health = Math.min(100, Game.state.vitals.health + 5);
            this.showToast('Отдых у кулера', 'Приятный смол-ток с коллегами разгрузил голову.');
        }
        this.updateHUD();
        this.closeModal();
    },

    payBill(type, amount) {
        if (Game.state.finances.rubles < amount) {
            GameApp.showToast('Недостаточно средств', 'На банковском счёте не хватает денег для оплаты.', 'error');
            return;
        }
        AudioEngine.playSuccess();
        Game.state.finances.rubles -= amount;
        if (type === 'rent') Game.state.finances.rentPaid = true;
        if (type === 'utilities') Game.state.finances.utilitiesPaid = true;
        this.updateHUD();
        this.showToast('Счет оплачен', `С вашего счета списано ${amount.toLocaleString('ru-RU')} ₽.`, 'success');
    }
};

window.addEventListener('load', () => {
    GameApp.init();
});


// Explicitly expose on window for bulletproof inline HTML onclick handlers
if (typeof window !== 'undefined') {
    window.GameApp = GameApp;
    window.BankEngine = BankEngine;
    window.AiDevBot = AiDevBot;
    window.PhoneEngine = PhoneEngine;
    window.ShopEngine = ShopEngine;
    window.DnsEngine = DnsEngine;
    window.LemanaEngine = LemanaEngine;
    window.DnsCatalog = DnsCatalog;
    window.LemanaCatalog = LemanaCatalog;
    window.InventoryEngine = InventoryEngine;
    window.ProfileEngine = ProfileEngine;
    window.SaveSystem = SaveSystem;
    window.ShopCatalog = ShopCatalog;
    window.HiringEngine = HiringEngine;
    window.InterviewEngine = InterviewEngine;
    window.ServerTerminal = ServerTerminal;
    window.PlayerController = PlayerController;
    window.Engine3D = Engine3D;
    window.AudioEngine = AudioEngine;
    window.Game = Game;
}



// ==========================================
// DEVOS 3.0 MODERN UI EXTRAS (CMD+K, GUTTER, CONFIRM, TOUCH)
// ==========================================
const UIExtras = {
    _confirmCb: null,

    confirm(title, message, onYes) {
        const ov = document.getElementById('confirm-overlay');
        const t = document.getElementById('confirm-title');
        const m = document.getElementById('confirm-msg');
        if (!ov || !t || !m) { if (onYes) onYes(); return; }
        t.textContent = title;
        m.textContent = message;
        this._confirmCb = onYes;
        ov.style.display = 'flex';
    },

    resolveConfirm(accepted) {
        const ov = document.getElementById('confirm-overlay');
        if (ov) ov.style.display = 'none';
        const cb = this._confirmCb;
        this._confirmCb = null;
        if (accepted && typeof cb === 'function') cb();
    },

    syncCodeGutter() {
        const editor = document.getElementById('code-editor');
        const gutter = document.getElementById('code-gutter');
        if (!editor || !gutter) return;
        const lines = (editor.value || '').split('\n').length;
        let out = '';
        for (let i = 1; i <= Math.max(lines, 1); i++) out += i + '\n';
        gutter.textContent = out;
        gutter.scrollTop = editor.scrollTop;
    },

    toggleCmdK(force) {
        const ov = document.getElementById('cmdk-overlay');
        const inp = document.getElementById('cmdk-input');
        if (!ov) return;
        const show = typeof force === 'boolean' ? force : ov.style.display !== 'flex';
        ov.style.display = show ? 'flex' : 'none';
        if (show && inp) {
            inp.value = '';
            this.filterCmdK('');
            setTimeout(() => inp.focus(), 30);
        }
    },

    cmdItems: [
        { label: '📝 DevStudio IDE — Код и задачи', hint: 'DevOS', action: () => GameApp.openWorkstationWithApp('ide') },
        { label: '📊 Jira / DevTrack — Канбан-доска', hint: 'DevOS', action: () => GameApp.openWorkstationWithApp('board') },
        { label: '💬 Matterchat — Командный чат', hint: 'DevOS', action: () => GameApp.openWorkstationWithApp('chat') },
        { label: '💼 hh.ru — Поиск работы и отклики', hint: 'Карьера', action: () => GameApp.openWorkstationWithApp('hh') },
        { label: '💳 Т-Банк Онлайн — Карты и кредиты', hint: 'Финансы', action: () => GameApp.openWorkstationWithApp('bank') },
        { label: '🛒 Ozon IT-Маркет — Девайсы и курсы', hint: 'Магазин', action: () => GameApp.openWorkstationWithApp('shop') },
        { label: '⚡ DNS Техника — Железо и консоли', hint: 'Магазин', action: () => GameApp.openWorkstationWithApp('dns') },
        { label: '🛠️ Лемано Про — Ремонт квартиры', hint: 'Магазин', action: () => GameApp.openWorkstationWithApp('lemana') },
        { label: '🎒 Инвентарь и баффы', hint: 'Персонаж', action: () => GameApp.openWorkstationWithApp('inv') },
        { label: '👤 Профиль и статистика', hint: 'Персонаж', action: () => GameApp.openWorkstationWithApp('profile') },
        { label: '📱 Открыть / Закрыть смартфон', hint: '[T]', action: () => PhoneEngine.toggle() },
        { label: '💡 Переключить свет в комнате', hint: '[L]', action: () => Engine3D.toggleRoomLight() },
        { label: '💾 Сохранить прогресс', hint: 'Save', action: () => SaveSystem.manualSave() },
    ],

    filterCmdK(query) {
        const list = document.getElementById('cmdk-list');
        if (!list) return;
        const q = (query || '').trim().toLowerCase();
        const matches = this.cmdItems.filter(it => !q || it.label.toLowerCase().includes(q) || it.hint.toLowerCase().includes(q));
        list.innerHTML = '';
        matches.forEach(item => {
            const btn = document.createElement('button');
            btn.className = 'cmdk-item';
            btn.innerHTML = `<span>${item.label}</span><span>${item.hint}</span>`;
            btn.onclick = () => {
                this.toggleCmdK(false);
                item.action();
            };
            list.appendChild(btn);
        });
    },

    toggleTouchControls() {
        const el = document.getElementById('touch-controls');
        if (el) el.classList.toggle('visible');
    },

    bindTouchKey(keyCode, isDown) {
        if (typeof PlayerController !== 'undefined' && PlayerController.keys) {
            PlayerController.keys[keyCode] = isDown;
        }
    },

    initStartSavePreview() {
        try {
            const raw = localStorage.getItem('it_simulator_russia_save_v3');
            if (!raw) return;
            const data = JSON.parse(raw);
            const banner = document.getElementById('start-save-banner');
            const info = document.getElementById('start-save-info');
            if (banner && info && data && data.career) {
                const rub = (data.finances && typeof data.finances.rubles === 'number') ? data.finances.rubles.toLocaleString('ru-RU') : '0';
                const day = data.day || 1;
                info.textContent = `Найдено сохранение: ${data.career.grade || 'Developer'} • День ${day} • ${rub} ₽`;
                banner.style.display = 'flex';
            }
        } catch (e) {}
    },

    initDragLookFallback() {
        const canvas = document.getElementById('game-canvas');
        if (!canvas) return;
        let dragging = false;
        let lastX = 0, lastY = 0;
        canvas.addEventListener('mousedown', (e) => {
            if (!document.pointerLockElement && Game.state && !Game.state.isPaused) {
                dragging = true;
                lastX = e.clientX;
                lastY = e.clientY;
            }
        });
        window.addEventListener('mouseup', () => { dragging = false; });
        window.addEventListener('mousemove', (e) => {
            if (!dragging || document.pointerLockElement || !Game.state || Game.state.isPaused) return;
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            lastX = e.clientX;
            lastY = e.clientY;
            if (typeof PlayerController !== 'undefined') {
                PlayerController.yaw -= dx * 0.004;
                PlayerController.pitch = Math.max(-1.4, Math.min(1.4, PlayerController.pitch - dy * 0.004));
            }
        });
    },

    init() {
        this.initStartSavePreview();
        this.initDragLookFallback();
        const editor = document.getElementById('code-editor');
        if (editor) {
            editor.addEventListener('input', () => this.syncCodeGutter());
            editor.addEventListener('scroll', () => {
                const gutter = document.getElementById('code-gutter');
                if (gutter) gutter.scrollTop = editor.scrollTop;
            });
            setInterval(() => this.syncCodeGutter(), 400);
        }
        window.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                this.toggleCmdK();
            } else if (e.key === 'Escape') {
                this.toggleCmdK(false);
                this.resolveConfirm(false);
            }
        });
        if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
            const tc = document.getElementById('touch-controls');
            if (tc) tc.classList.add('visible');
        }
    }
};
window.addEventListener('DOMContentLoaded', () => UIExtras.init());
