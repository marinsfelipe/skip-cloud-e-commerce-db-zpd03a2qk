migrate(
  (app) => {
    const rule = "@request.auth.id != '' && @request.auth.role = 'Admin'"
    ;['contact_messages', 'contacts'].forEach((name) => {
      const col = app.findCollectionByNameOrId(name)
      col.listRule = rule
      col.viewRule = rule
      col.updateRule = rule
      col.deleteRule = rule
      app.save(col)
    })
  },
  (app) => {
    const rule = "@request.auth.id != ''"
    ;['contact_messages', 'contacts'].forEach((name) => {
      const col = app.findCollectionByNameOrId(name)
      col.listRule = rule
      col.viewRule = rule
      col.updateRule = rule
      col.deleteRule = rule
      app.save(col)
    })
  },
)
