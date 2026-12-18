// Resumo de analytics para o Dashboard do painel.
// Devolve apenas contagens agregadas (totais e últimos 7 dias) e uma janela
// pequena dos eventos mais recentes — nunca a coleção inteira.
routerAdd(
  'GET',
  '/backend/v1/analytics/dashboard-summary',
  (e) => {
    const DAYS = 7
    const RECENT_LIMIT = 200

    const countType = (type) =>
      $app.countRecords('site_analytics', $dbx.exp('event_type = {:t}', { t: type }))

    // Janela de um dia (UTC) para o gráfico, por contagem com filtro de data
    const countDay = (type, startDay, endDay) =>
      $app.countRecords(
        'site_analytics',
        $dbx.exp('event_type = {:t} && created >= {:s} && created < {:e}', {
          t: type,
          s: startDay + ' 00:00:00',
          e: endDay + ' 00:00:00',
        }),
      )

    const dayKey = (d) => d.toISOString().split('T')[0]

    const dailyCounts = []
    const today = new Date()
    for (let i = DAYS - 1; i >= 0; i--) {
      const start = new Date(today)
      start.setUTCDate(start.getUTCDate() - i)
      const end = new Date(start)
      end.setUTCDate(end.getUTCDate() + 1)
      const startDay = dayKey(start)
      const endDay = dayKey(end)
      dailyCounts.push({
        date: startDay,
        views: countDay('page_view', startDay, endDay),
        clicks: countDay('click', startDay, endDay),
      })
    }

    const recent = $app.findRecordsByFilter('site_analytics', '1=1', '-created', RECENT_LIMIT, 0)
    const recentEvents = recent.map((r) => ({
      event_type: r.getString('event_type'),
      path: r.getString('path'),
      element_label: r.getString('element_label'),
      created: r.getString('created'),
    }))

    return e.json(200, {
      totalViews: countType('page_view'),
      totalClicks: countType('click'),
      dailyCounts: dailyCounts,
      recentEvents: recentEvents,
      recentLimit: RECENT_LIMIT,
    })
  },
  $apis.requireAuth(),
)
