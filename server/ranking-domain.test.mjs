import assert from "node:assert/strict";
import test from "node:test";
import { adminTokenMatches, aliasAllowed, campaignWorldFromLegacyWorld, hashDeviceToken, normalizeAlias, provisionalName, publicAlias, validateDeviceCredentials, validateProgress, aliasKey } from "./ranking-domain.mjs";

test("normaliza alias infantiles sin permitir texto arbitrario", () => {
  assert.equal(normalizeAlias("  Moche   Luna "), "Moche Luna");
  assert.equal(normalizeAlias("No"), null);
  assert.equal(normalizeAlias("Noa!"), null);
  assert.equal(normalizeAlias("Un alias demasiado largo"), null);
});

test("acepta únicamente totales posibles del progreso", () => {
  assert.deepEqual(validateProgress({ world: 12, completedLevels: 30, stickers: 36, bossChallenges: 12 }), {
    world: 12, campaignWorld: 10, completedLevels: 30, stickers: 36, bossChallenges: 12,
  });
  assert.deepEqual(validateProgress({ world: 13, completedLevels: 33, stickers: 39, bossChallenges: 13 }), {
    world: 13, campaignWorld: 11, completedLevels: 33, stickers: 39, bossChallenges: 13,
  });
  assert.deepEqual(validateProgress({ world: 16, completedLevels: 42, stickers: 48, bossChallenges: 16 }), {
    world: 16, campaignWorld: 14, completedLevels: 42, stickers: 48, bossChallenges: 16,
  });
  assert.deepEqual(validateProgress({ world: 17, completedLevels: 45, stickers: 51, bossChallenges: 17 }), {
    world: 17, campaignWorld: 15, completedLevels: 45, stickers: 51, bossChallenges: 17,
  });
  assert.deepEqual(validateProgress({ world: 18, completedLevels: 58, stickers: 64, bossChallenges: 19 }), {
    world: 18, campaignWorld: 16, completedLevels: 58, stickers: 64, bossChallenges: 19,
  });
  assert.equal(validateProgress({ world: 19, completedLevels: 58, stickers: 64, bossChallenges: 19 }), null);
  assert.equal(validateProgress({ world: 1.5, completedLevels: 2, stickers: 3, bossChallenges: 4 }), null);
});

test("migra IDs históricos sin confundir agua y nubes con mundos de campaña", () => {
  assert.equal(campaignWorldFromLegacyWorld(6), 6);
  assert.equal(campaignWorldFromLegacyWorld(7), null);
  assert.equal(campaignWorldFromLegacyWorld(8), null);
  assert.equal(campaignWorldFromLegacyWorld(9), 7);
  assert.equal(campaignWorldFromLegacyWorld(12), 10);
  assert.equal(campaignWorldFromLegacyWorld(13), 11);
  assert.equal(validateProgress({ world: 8, completedLevels: 3, stickers: 0, bossChallenges: 0 }).campaignWorld, null);
  assert.equal(validateProgress({ world: 12, campaignWorld: 12, completedLevels: 30, stickers: 36, bossChallenges: 12 }), null);
});

test("las manzanas son acumulativas, opcionales y enteros seguros", () => {
  const progress = { world: 0, completedLevels: 0, stickers: 0, bossChallenges: 0 };
  assert.equal(Object.hasOwn(validateProgress(progress), "totalApples"), false);
  for (const totalApples of [0, 1, Number.MAX_SAFE_INTEGER]) {
    assert.equal(validateProgress({ ...progress, totalApples }).totalApples, totalApples);
  }
  for (const totalApples of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1, Infinity, NaN, "4", null, undefined]) {
    assert.equal(validateProgress({ ...progress, totalApples }), null);
  }
});

test("la fecha opcional distingue el pasado desconocido y valida el calendario real", () => {
  const progress = { world: 0, completedLevels: 0, stickers: 0, bossChallenges: 0 };
  assert.equal(Object.hasOwn(validateProgress(progress), "achievedAt"), false);
  assert.equal(validateProgress({ ...progress, achievedAt: null }).achievedAt, null);
  assert.equal(validateProgress({ ...progress, achievedAt: "2024-02-29T12:30:00+02:00" }).achievedAt, "2024-02-29T10:30:00.000Z");
  assert.equal(validateProgress({ ...progress, achievedAt: "2026-10-20T08:00:00.123Z" }).achievedAt, "2026-10-20T08:00:00.123Z");
  for (const achievedAt of ["ayer", "", "2026-02-29T00:00:00Z", "2024-02-30T00:00:00Z",
    "2026-13-01T00:00:00Z", "2026-00-01T00:00:00Z", "2026-01-00T00:00:00Z",
    "2026-01-01", "2026-01-01T24:00:00Z", "2026-01-01T12:60:00Z",
    "2026-01-01T12:00:60Z", "2026-01-01T12:00:00+24:00", "2026-01-01T12:00:00+01:60",
    "0000-01-01T00:00:00Z", undefined, 123, {}]) {
    assert.equal(validateProgress({ ...progress, achievedAt }), null, String(achievedAt));
  }
});

test("valida tarjetas generadas por el cliente sin aceptar tarjetas parciales", () => {
  const deviceId = "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA";
  const deviceToken = "a".repeat(43);
  assert.deepEqual(validateDeviceCredentials({ deviceId, deviceToken }), { id: deviceId.toLowerCase(), token: deviceToken });
  assert.equal(validateDeviceCredentials({ deviceId }), null);
  assert.equal(validateDeviceCredentials({ deviceId: "mal", deviceToken }), null);
  assert.equal(validateDeviceCredentials({ deviceId, deviceToken: "" }), null);
});

test("la tarjeta de un dispositivo nunca se almacena sin cifrar", () => {
  assert.notEqual(hashDeviceToken("sal", "tarjeta"), "tarjeta");
  assert.equal(hashDeviceToken("sal", "tarjeta"), hashDeviceToken("sal", "tarjeta"));
});

test("el filtro rechaza lo obvio tras normalizar tildes, números, otros alfabetos y espacios", () => {
  for (const alias of ["puta", "Pu7a", "PUTA", "p u t a", "p_u-t_a", "M1erda", "mierdecilla", "Ρuta", "рuta", "FUUUCK", "Sh1t", "H1J0PUT4", "Hitler2", "Cono", "Teta Loca", "C4br0n"]) {
    assert.equal(aliasAllowed(alias), false, alias);
  }
  for (const alias of ["NoaLuna", "Computadora", "Pasado", "Cassandra", "Tontería", "Mariposa", "Pedro", "Cumbre", "Escultura", "Conocer", "Maricarmen",
    "Bob", "Marsella", "Dickens", "Zorro 12", "Nigeria", "Skill", "Anaconda", "Sexto", "Tetera", "Kiko", "Gatito_99", "Pingüino", "Ñandú"]) {
    assert.equal(aliasAllowed(alias), true, alias);
  }
});

test("el nombre provisional es un animal y un número, fijo para cada tarjeta", () => {
  const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
  assert.match(provisionalName(id), /^\p{Lu}[\p{L}]+ (?:[1-9]|[1-9]\d)$/u);
  assert.equal(provisionalName(id), provisionalName(id.toUpperCase()));
  const nombres = new Set(Array.from({ length: 50 }, (_, index) => provisionalName(`0f8fad5b-d9cb-469f-a165-${String(index).padStart(12, "0")}`)));
  assert.ok(nombres.size > 40, "cambia de una tarjeta a otra");
});

test("lo que ven los demás según el estado del alias", () => {
  const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
  assert.equal(publicAlias({ id, alias: "Nueva", aliasStatus: "approved", approvedAlias: "Nueva" }), "Nueva");
  assert.equal(publicAlias({ id, alias: "Nueva", aliasStatus: "pending", approvedAlias: "Vieja" }), "Vieja");
  assert.equal(publicAlias({ id, alias: "Nueva", aliasStatus: "rejected", approvedAlias: "Vieja" }), "Vieja");
  assert.equal(publicAlias({ id, alias: "Nueva", aliasStatus: "pending", approvedAlias: null }), provisionalName(id));
  assert.equal(publicAlias({ id, alias: "Nueva", aliasStatus: "hidden", approvedAlias: "Vieja" }), provisionalName(id));
});

test("la clave de administración: corta, ausente o distinta no vale", () => {
  const clave = "clave-de-prueba-larga-0123456789";
  assert.equal(adminTokenMatches(clave, clave), true);
  for (const supplied of [undefined, null, "", clave.slice(0, -1), `${clave}x`, clave.toUpperCase()]) assert.equal(adminTokenMatches(clave, supplied), false, String(supplied));
  assert.equal(adminTokenMatches("corta", "corta"), false, "una clave de menos de 16 caracteres no se acepta");
  assert.equal(adminTokenMatches(undefined, "algo"), false);
});

test("la cubeta de fichas deja pasar el tope, dice cuánto esperar y se recupera con el tiempo", async () => {
  const { createRateLimiter } = await import("./ranking-domain.mjs");
  let now = 0;
  const limiter = createRateLimiter({ now: () => now });
  const rule = { max: 5, windowMs: 3_600_000 };
  for (let i = 0; i < 5; i += 1) assert.deepEqual(limiter.take("a", rule), { ok: true });
  assert.deepEqual(limiter.take("a", rule), { ok: false, retryAfter: 720 }, "una ficha tarda 3600 s / 5");
  assert.deepEqual(limiter.take("b", rule), { ok: true }, "cada clave tiene su cubeta");
  now = 719_000;
  assert.equal(limiter.take("a", rule).ok, false, "esperar menos de lo dicho no basta");
  assert.equal(limiter.take("a", rule).retryAfter, 1, "y la espera nunca baja de un segundo");
  now = 720_000;
  assert.deepEqual(limiter.take("a", rule), { ok: true });
  assert.equal(limiter.take("a", rule).ok, false);
});

test("el limitador olvida las cubetas llenas y no crece sin tope con claves nuevas", async () => {
  const { createRateLimiter } = await import("./ranking-domain.mjs");
  let now = 0;
  const limiter = createRateLimiter({ now: () => now, maxKeys: 100 });
  const rule = { max: 2, windowMs: 1_000 };
  for (let i = 0; i < 100; i += 1) limiter.take(`k${i}`, rule);
  now = 10_000;
  limiter.take("nueva", rule);
  assert.equal(limiter.size, 1, "las cubetas ya recuperadas se olvidan");
  for (let i = 0; i < 1_000; i += 1) limiter.take(`x${i}`, rule);
  assert.ok(limiter.size <= 100);
});

test("la IP sale de X-Forwarded-For contando desde el proxy de confianza", async () => {
  const { clientIp, rateLimitGroup } = await import("./ranking-domain.mjs");
  const request = (forwarded) => ({ socket: { remoteAddress: "10.0.0.2" }, headers: forwarded === undefined ? {} : { "x-forwarded-for": forwarded } });
  assert.equal(clientIp(request("1.2.3.4")), "1.2.3.4");
  assert.equal(clientIp(request("6.6.6.6, 1.2.3.4")), "1.2.3.4", "lo que escribió el cliente va a la izquierda y no cuenta");
  assert.equal(clientIp(request("6.6.6.6, 1.2.3.4, 10.0.0.9"), 2), "1.2.3.4");
  assert.equal(clientIp(request("1.2.3.4"), 0), "10.0.0.2", "sin proxy de confianza se ignora la cabecera");
  assert.equal(clientIp(request()), "10.0.0.2");
  assert.deepEqual(["OPTIONS /v1/devices", "POST /v1/devices", "POST /v1/alias", "POST /v1/progress", "GET /health", "GET /v1/leaderboard", "GET /v1/admin/aliases"]
    .map((route) => rateLimitGroup(...route.split(" "))), [null, "registro", "registro", "progreso", "consulta", "consulta", "consulta"]);
});

test("alias: solo letras latinas, tildes juntas con su letra y una clave que cabe en minúsculas", () => {
  for (const alias of ["Noa", "Ñoño", "Çelia", "Àlex 2", "Luna_7", "Mar-ia", "İsabel"]) assert.equal(normalizeAlias(alias), alias);
  // «a» + tilde aparte se junta en «á».
  assert.equal(normalizeAlias("Noá"), "Noá");
  for (const alias of ["Noа", "Ноа", "Νοα", "ノア", "İ".repeat(16), "No", "x".repeat(17), "Noa!", "Noa٣"]) assert.equal(normalizeAlias(alias), null, alias);
  assert.equal(aliasKey("İsabel").length, 7);
});
