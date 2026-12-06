import type { CaseVisualSpec } from './caseVisualTypes'

export const caseVisuals: Record<string, CaseVisualSpec[]> = {
  'partner-portal': [
    {
      id: 'portal-map', group: 'context', after: 'Задача Partner Portal', title: 'Карта рабочего кабинета', kind: 'levels',
      items: [
        { label: 'Контроль', detail: 'Дашборд: показатели, динамика и статусы за период', note: 'Сводка за выбранный период' },
        { label: 'Операции', detail: 'Ордера, поиск и детали обмена', note: 'Переработаны существующие разделы' },
        { label: 'Самообслуживание', detail: 'Вебхуки, комиссии, документация, клиенты и команда', note: 'Новые сценарии и переработка существующих' },
      ],
    },
    {
      id: 'portal-flow', group: 'structure', after: 'Структура кабинета объединяет', title: 'Основной путь проверки', kind: 'flow', numbered: true,
      items: [
        { label: 'Дашборд', detail: 'Оценить период и заметить отклонение' },
        { label: 'Поиск ордера', detail: 'Найти операцию через список и фильтры' },
        { label: 'Детали', detail: 'Сверить статус, суммы, комиссии и данные клиента' },
        { label: 'Данных достаточно?', branches: { yes: 'Определить следующий шаг', no: 'Перейти к диагностике' } },
        { label: 'Диагностика', detail: 'Проверить вебхук, запрос и ответ; затем повторить проверку или передать данные в поддержку' },
      ],
    },
    {
      id: 'portal-orders-before-after', group: 'concept', after: 'Компактные фильтры', title: 'Работа с ордерами: до и после', kind: 'comparison',
      presentation: 'before-after',
      items: [
        { label: 'До', detail: 'Крупный блок фильтров; данные для сверки разнесены по странице', tone: 'problem' },
        { label: 'После', detail: 'Фильтры в строке над таблицей; статус и финансовые данные сгруппированы; переход в детали остаётся рядом с ордером', tone: 'solution' },
      ],
    },
    {
      id: 'portal-diagnostics', group: 'concept', after: 'Так можно проверить обмен данными', title: 'Два уровня диагностики', kind: 'comparison',
      presentation: 'comparison',
      items: [
        { label: 'Операция', detail: 'Какой у ордера финансовый статус и какие суммы нужно сверить?', tone: 'neutral' },
        { label: 'Уведомление', detail: 'Было ли событие доставлено в систему партнёра? Что содержат запрос и ответ?', tone: 'neutral' },
      ], caption: 'Один и тот же ордер проверяется на двух уровнях: результат обмена и доставка события',
    },
    {
      id: 'portal-mobile', group: 'concept', after: 'детали операции выстроены', title: 'Та же задача на узком экране', kind: 'columns',
      columns: ['Десктоп', 'Мобильный экран', 'Что сохраняется'],
      items: [
        { label: 'Строка таблицы', detail: 'Карточка ордера', note: 'Статус и данные для первичной проверки' },
        { label: 'Панель фильтров', detail: 'Нижняя панель', note: 'Поиск и уточнение списка' },
        { label: 'Боковая навигация', detail: 'Меню', note: 'Доступ к рабочим разделам' },
      ],
    },
  ],
  skywallet: [
    {
      id: 'wallet-ecosystem', group: 'context', after: 'Продукт объединял два ключевых сценария', title: 'Два контура одной экосистемы', kind: 'comparison',
      presentation: 'comparison',
      items: [
        { label: 'SkyWallet', detail: 'Некастодиальный кошелёк: пользователь самостоятельно хранит активы и управляет ключами', tone: 'neutral' },
        { label: 'SkyCapital', detail: 'Биржевой контур: обмен, пополнение и вывод через платформу', tone: 'neutral' },
      ],
    },
    {
      id: 'wallet-risks', group: 'context', after: 'не учесть сетевую комиссию', title: 'Карта ошибок пользователя', kind: 'matrix',
      presentation: 'risks',
      items: [
        { label: 'Seed-фраза', detail: 'Потеря доступа без возможности восстановления через поддержку', tone: 'problem' },
        { label: 'Сеть и адрес', detail: 'Перевод с несовместимыми параметрами', tone: 'problem' },
        { label: 'Комиссия', detail: 'Недостаточно средств для завершения отправки', tone: 'problem' },
        { label: 'Тип счёта', detail: 'Путаница между личным кошельком и биржевым балансом', tone: 'problem' },
      ],
    },
    {
      id: 'wallet-architecture', group: 'structure', after: 'Построила общую карту продукта', title: 'Архитектура MVP', kind: 'levels',
      items: [
        { label: 'Вход и безопасность', detail: 'Онбординг, создание и импорт, seed-фраза, пароль, восстановление' },
        { label: 'Кошелёк', detail: 'Wallet, Account, сети, активы, детали и история' },
        { label: 'Операции', detail: 'Отправка, получение, DEX-обмен и биржевой сценарий' },
      ],
    },
    {
      id: 'wallet-send', group: 'structure', after: 'Отслеживание статуса', title: 'Отправка: контроль на каждом шаге', kind: 'flow', numbered: true,
      items: [
        { label: 'Актив', detail: 'Выбрать актив и увидеть доступный баланс' },
        { label: 'Адрес', detail: 'Ввести или сканировать; проверить формат и сеть' },
        { label: 'Сумма и комиссия', detail: 'Убедиться, что баланса достаточно' },
        { label: 'Проверка', detail: 'Повторно увидеть сумму, адрес, сеть и fee' },
        { label: 'Подтверждение', detail: 'Отправить и отслеживать статус' },
      ],
    },
    {
      id: 'wallet-send-design', group: 'concept', after: 'Перед отправкой ещё раз показывала', title: 'От формы к пошаговому сценарию', kind: 'comparison',
      presentation: 'before-after',
      items: [
        { label: 'Ранний подход', detail: 'Все поля и контекст операции в одной форме', tone: 'problem' },
        { label: 'Финальная логика', detail: 'Выбор актива → ввод данных → проверка → подтверждение', tone: 'solution' },
      ],
    },
  ],
}

export function visualsAfter(projectId: string, group: string, text: string): CaseVisualSpec[] {
  return (caseVisuals[projectId] ?? []).filter((visual) => visual.group === group && text.includes(visual.after))
}
