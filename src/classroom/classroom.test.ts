import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
import { initial, attempt, rankIndex } from '../core/progress'
import { report, validReport, trend, advice } from './report'
import { writer } from './cloud'
import { generate, objective, worlds, type Run } from '../core/academy'
import { readBackup, backup } from '../core/storage'
import { recommend, reviewRun } from '../core/review'
import { firstRound } from '../core/round'

describe('curva de aprendizaje', () => {
  for (const lang of ['es', 'en'] as const)
    it(lang + ' · objetivos y requisitos de los quince mundos', () => {
      const taught = new Set()
      worlds.forEach((_, world) => {
        const run: Run = { mode: 'lesson', game: -1, unit: 0, world }
        for (let unit = 0; unit < 4; unit++) {
          expect(objective(lang, world * 5 + unit)).toBeTruthy()
          for (let i = 0; i < 3; i++) {
            const q = generate({ ...run, unit }, i, 3, lang, () => 0)
            taught.add(q.topic)
            if ([1, 2, 3].includes(world) && unit >= 2)
              expect(Math.max(q.value.length, q.answer.length)).toBeGreaterThan(4)
            if (world === 7 && unit === 3) expect(Number(q.answer) < 0).toBe(i !== 0)
          }
        }
        for (let i = 0; i < 5; i++)
          expect(taught.has(generate({ ...run, mode: 'exam', unit: 4 }, i, 3, lang).topic)).toBe(true)
      })
      const old = { ...initial(), completed: 40 }
      const plan = recommend(old.journal, undefined, 40)
      expect(plan.topics).toHaveLength(8)
      const saved = firstRound(reviewRun(plan), old.journal)
      expect(readBackup(backup({ ...old, saved: [saved] })).profile.saved[0]).toEqual(saved)
    })
  it('distingue el rango y la precisión reciente de la ruta', () => {
    expect([0, 599, 600, 1200, 1800, 8000].map(rankIndex)).toEqual([0, 0, 1, 2, 3, 7])
    const p = attempt(initial(), false, new Date(), {
      topic: 'ones',
      value: '010',
      choices: ['0', '1', '2', '3'],
      level: 0,
    })
    const r = validReport(report(p, 'uno'))
    expect(advice(r, 'es')).toContain('Bits encendidos')
    expect(r).not.toHaveProperty('saved')
    expect(r.skills[0]).not.toHaveProperty('value')
    expect(() => validReport({ ...r, correct: 2 })).toThrow()
    expect(trend([])).toBe(null)
    expect(
      trend(
        [
          { date: '2026-12-24', attempts: 5, correct: 2, reviews: 1 },
          { date: '2026-12-31', attempts: 5, correct: 4, reviews: 0 },
        ],
        '2026-12-31',
      ),
    ).toBe(40)
  })
  it('serializa las escrituras sin sobrescribir una sesión más nueva', async () => {
    const p = initial()
    const saved: number[] = [],
      states: string[] = []
    const save = writer(
      { alias: 'uno', code: null, revision: 0, profile: p },
      (s) => states.push(s),
      async (_, args) => {
        saved.push(Number(args?.expected))
        if (saved.length === 3) throw Error('conflict')
        return saved.length
      },
    )
    await Promise.all([save(p), save(attempt(p, true))])
    await save(p)
    await save(p)
    expect(saved).toEqual([0, 1, 2])
    expect(states.at(-1)).toBe('conflict')
  })
})
it('PostgreSQL · invitaciones, sesión, separación entre aulas y escrituras concurrentes', async () => {
  const db = new PGlite()
  try {
    await db.exec(`create role service_role;create role anon;create role authenticated;create schema auth;
 create table auth.users(id uuid primary key,email text unique,raw_app_meta_data jsonb);
 create function auth.uid() returns uuid language sql as $$ select current_setting('request.jwt.claim.sub')::uuid $$;`)
    await db.exec(readFileSync('supabase/migrations/202701010001_classroom.sql', 'utf8'))
    const single = async (sql: string, params: unknown[] = []) =>
      Object.values((await db.query<Record<string, any>>(sql, params)).rows[0])[0]
    const issue = async () => single('insert into bq.invites default values returning code')
    async function join(alias: string, code: string) {
      const id = randomUUID()
      await db.query('insert into auth.users values($1,$2,$3)', [
        id,
        alias + '@bitquest.invalid',
        JSON.stringify({ bq_invite: code }),
      ])
      return id
    }
    const as = async (id: string) => {
      await db.exec('reset role')
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id])
      await db.exec('set role authenticated')
    }
    // Auth initially inserts a row, then attaches app metadata in the same transaction.
    const phased = randomUUID()
    await db.transaction(async (tx) => {
      await tx.query("insert into auth.users values($1,'phased@bitquest.invalid','{}')", [phased])
      await tx.query(
        "update auth.users set raw_app_meta_data=jsonb_build_object('bq_invite',$1::text) where id=$2",
        [
          (await tx.query<{ code: string }>('insert into bq.invites default values returning code'))
            .rows[0].code,
          phased,
        ],
      )
    })
    expect(await single('select raw_app_meta_data from auth.users where id=$1', [phased])).toEqual({})
    const invite = await issue()
    const prof = await join('profe', invite)
    const other = await join('docente', await issue())
    await expect(join('error', invite)).rejects.toThrow()
    await expect(join('error', '')).rejects.toThrow()
    const code = await single('select code from bq.members where id=$1', [prof])
    const a = await join('uno', code),
      b = await join('dos', code)
    await db.exec(readFileSync('supabase/migrations/202701010002_groups.sql', 'utf8'))
    await db.exec(readFileSync('supabase/migrations/202701010003_assessments.sql', 'utf8'))
    await db.exec(readFileSync('supabase/migrations/202701010004_studio.sql', 'utf8'))
    const later = await join('nuevo', await issue())
    await as(later)
    expect(await single('select jsonb_array_length(public.bq_workspace())')).toBe(1)
    await db.exec('reset role')
    await db.exec('set role anon')
    await expect(db.query('select public.bq_me()')).rejects.toThrow()
    await as(a)
    await expect(db.query('select * from bq.members')).rejects.toThrow()
    expect(await single('select public.bq_rotate()')).toBeNull()
    expect(await single('select count(*) from public.bq_class()')).toBe(0)
    const p = attempt(initial(), true)
    const params = [JSON.stringify(p), JSON.stringify(report(p, 'fake'))]
    expect(await single('select public.bq_save(0,$1,$2)', params)).toBe(1)
    await expect(db.query('select public.bq_save(0,$1,$2)', params)).rejects.toThrow()
    expect((await single('select public.bq_me()')).profile.correct).toBe(1)
    await as(b)
    expect((await single('select public.bq_me()')).profile).toBeNull()
    await as(other)
    expect(await single('select count(*) from public.bq_class()')).toBe(0)
    await as(prof)
    const rows = await db.query('select * from public.bq_class()')
    expect(rows.rows).toEqual([
      { alias: 'dos', summary: null },
      { alias: 'uno', summary: { ...report(p, 'uno'), alias: undefined } },
    ])
    expect(await single('select public.bq_rotate()')).not.toBe(code)
    const group = await single("select public.bq_workspace()->0->>'id'")
    const manage = (op: string, gid: string, val: string, extra = '') =>
      single('select public.bq_manage($1,$2,$3,$4)', [op, gid, val, extra])
    const second = await manage('create', group, 'B')
    const newCode = await manage('rotate', second, '')
    await db.exec('reset role')
    const third = await join('tres', newCode)
    await as(third)
    expect(await single("select public.bq_workspace()->0->>'id'")).toBe(second)
    await as(prof)
    await manage('move', second, 'dos')
    await manage('assign', group, 'length', '2099-12-01')
    const ticket = await manage('recover', group, 'uno')
    await as(other)
    await expect(manage('recover', group, 'uno')).rejects.toThrow()
    await as(a)
    expect(await single("select public.bq_workspace()->0->>'code'")).toBeNull()
    await expect(manage('create', group, 'C')).rejects.toThrow()
    await expect(single("select public.bq_redeem('uno',$1)", [ticket])).rejects.toThrow()
    let fresh = p
    for (let i = 0; i < 3; i++)
      fresh = attempt(fresh, true, new Date(), {
        topic: 'length',
        value: '010',
        choices: ['0', '1', '2', '3'],
        level: 0,
      })
    await single('select public.bq_save(1,$1,$2)', [
      JSON.stringify(fresh),
      JSON.stringify(report(fresh, 'uno')),
    ])
    expect(await single("select public.bq_workspace()->0->'tasks'->0->'results'->'uno'->'hits'")).toBe(
      3,
    )
    await as(b)
    expect(await single("select public.bq_workspace()->0->'tasks'")).toEqual([])
    const assess = (action: string, args: object = {}) =>
      single('select public.bq_assess($1,$2,$3)', [action, group, JSON.stringify(args)])
    const exam = {
      title: 'Exam',
      exam: true,
      due: '2099-12-01',
      level: 2,
      spec: [
        { topic: 'assign', weight: 3 },
        { topic: 'times', weight: 1 },
      ],
    }
    await expect(assess('list')).rejects.toThrow()
    await as(prof)
    const id = await assess('create', exam)
    await expect(
      assess('create', { ...exam, spec: [{ topic: 'invalid', weight: 5 }] }),
    ).rejects.toThrow()
    await as(a)
    await expect(assess('create', exam)).rejects.toThrow()
    await expect(assess('archive', { id })).rejects.toThrow()
    const qs = await assess('start', { id })
    expect(await assess('start', { id })).toEqual(qs)
    expect((await assess('list'))[0].results).toEqual({})
    await expect(assess('submit', { id, answers: [] })).rejects.toThrow()
    const answers = [qs[0][0] + qs[0][1], 0]
    expect(await assess('submit', { id, answers })).toBe(7.5)
    await expect(assess('submit', { id, answers })).rejects.toThrow()
    await as(other)
    await expect(assess('list')).rejects.toThrow()
    await as(prof)
    expect((await assess('list'))[0].results.uno.marks).toEqual([true, false])
    await assess('remove', { alias: 'uno' })
    await as(a)
    await expect(assess('list')).rejects.toThrow()
    await as(prof)
    await manage('move', group, 'uno')
    expect((await assess('list'))[0].results.uno.grade).toBe(7.5)
    await assess('archive', { id })
    const studio = (action: string, args: object = {}) =>
      single('select public.bq_studio($1,$2,$3)', [action, group, JSON.stringify(args)])
    const demo = {
      title: 'Sum',
      brief: 'Add',
      due: '2099-01-01',
      level: 1,
      tries: 1,
      rubric: 'Accuracy',
      samples: [{ input: '1', out: '2' }],
      hidden: [{ input: '9', out: '10' }],
    }
    const pid = await studio('create', demo)
    const token = await studio('award', { alias: 'uno', score: 85, track: 2 })
    await as(other)
    await expect(studio('list')).rejects.toThrow()
    await as(b)
    await expect(studio('list')).rejects.toThrow()
    await as(a)
    expect((await studio('list')).projects[0].hidden).toEqual([])
    await expect(studio('create', demo)).rejects.toThrow()
    await expect(studio('grade', { id: pid, grade: 10 })).rejects.toThrow()
    await studio('rank', { join: true })
    expect((await studio('list')).ranking[0].alias).toBe('uno')
    await studio('submit', { id: pid, source: 'print(2)' })
    await expect(studio('submit', { id: pid, source: 'print(3)' })).rejects.toThrow()
    await as(prof)
    expect((await studio('list')).projects[0].hidden).toEqual(demo.hidden)
    await studio('grade', { id: pid, grade: 8.5, alias: 'uno', attempt: 1, feedback: 'OK' })
    await as(a)
    expect((await studio('list')).projects[0].work[0]).toMatchObject({
      alias: 'uno',
      grade: 8.5,
      feedback: 'OK',
    })
    await db.exec('reset role;set role anon')
    expect((await single('select public.bq_verify($1)', [token])).alias).toBe('uno')
    await expect(studio('list')).rejects.toThrow()
    await as(prof)
    await studio('revoke', { alias: 'uno', token })
    expect(await single('select public.bq_verify($1)', [token])).toBeNull()
    await studio('archive', { id: pid })
    expect((await studio('list')).projects).toHaveLength(0)
    expect(await assess('list')).toEqual([])
    await db.exec('reset role;set role service_role')
    expect(await single("select public.bq_redeem('uno',$1)", [ticket])).toBe(a)
    expect(await single("select public.bq_redeem('uno',$1)", [ticket])).toBeNull()
    await db.exec('reset role')
    await expect(join('error', code)).rejects.toThrow()
  } finally {
    await db.close()
  }
}, 20000)
