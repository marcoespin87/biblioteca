# Convenciones por stack

Mismas 8 responsabilidades y las mismas reglas de `patron.md`; cambia cómo se expresan. Los archivos exactos están en
`../plantillas/stacks.json`. Sin dependencias nuevas: solo lo que el stack trae de base.

## javascript — ES modules + fetch
- Igual al ejemplo de `patron.md`. Clases + `export`. JSDoc para documentar `params`.
- Prueba: `node:test` + `node:assert/strict`, ejecutable con `testCommand`.

## typescript — fetch (React, Vue, Node 18+)
- Igual a JavaScript con tipos: `interface` para el dominio, el DTO (nombres originales) y `XxxParams` de la llamada
  (`headers`, `path`, `query`, `body` tipados; los sensibles como `string` obligatorio).
- El contrato del repositorio es una `interface`; la implementación `implements` esa interfaz.
- `createXxx(config?: Partial<XxxConfig>)` devuelve `{ execute(params: XxxParams): Promise<Modelo> }`.
- Prueba `*.test.ts` con la API de Vitest/Jest (`describe`, `it`, `expect`); no se ejecuta aquí.

## angular — TypeScript + HttpClient
- El cliente HTTP es un `@Injectable()` que usa `HttpClient` (`firstValueFrom` para devolver `Promise`), con `timeout()`
  de RxJS; `HttpParams` para query, `HttpHeaders` para headers. Errores: `HttpErrorResponse` → error con `status` y `error`.
- Configuración por `InjectionToken<XxxConfig>` (baseUrl por ambiente).
- El contrato del repositorio es una clase abstracta (sirve como token de DI); la implementación la extiende.
- Punto de entrada `{name}.providers.ts`: `provideXxx(config?: Partial<XxxConfig>): Provider[]` que registra token,
  API, repositorio y caso de uso. El caso de uso es `@Injectable()` con `execute(params)`.
- Prueba `*.spec.ts` (Jasmine/Jest) del DTO y el mapper puros, sin TestBed ni HttpClient.

## java-spring — Java 21 + Spring Boot (RestClient)
- Dominio con `record`; contrato del repositorio como `interface`; caso de uso con inyección por constructor.
- DTO como `record` con los nombres originales (`@JsonProperty` si no son válidos en Java); validación en un método
  `validar()` que lanza `IllegalStateException`.
- Cliente con `RestClient` (`uriBuilder` para path y query, `.headers(...)`), timeout en la `ClientHttpRequestFactory`;
  errores con `.onStatus(...)` → excepción propia con estado y cuerpo.
- Parámetros de llamada en un `record XxxParams`.
- `config/{Pascal}Config.java`: `@Configuration` + `@ConfigurationProperties("consumos.{name}")` con baseUrl y timeout.
- Prueba JUnit 5 del DTO + mapper (Jackson `ObjectMapper` con el ejemplo como texto).
- El paquete Java lo decide Desarrollo; usar `package consumos.{snake};` como provisional.

## dotnet — .NET 8 / C# (HttpClient)
- Dominio con `record`; contrato `I{Pascal}Repository`; caso de uso con inyección por constructor.
- DTO con `[JsonPropertyName]` para nombres originales; `System.Text.Json`.
- Cliente tipado con `HttpClient` (`IHttpClientFactory`), `CancellationToken` + `Timeout`; error propio con
  `StatusCode` y `Body`.
- `{Pascal}ServiceCollectionExtensions.cs`: `AddXxx(this IServiceCollection, Action<XxxOptions>)`.
- Prueba xUnit del DTO + mapper con el ejemplo como texto.
- Namespace provisional `Consumos.{Pascal}`.

## python — Python 3.11+ sin dependencias
- Dominio con `@dataclass(frozen=True)`; contrato con `typing.Protocol` o `abc.ABC`.
- Cliente con `urllib.request` (`Request`, `urlopen(timeout=…)`), `urllib.parse.quote` para path y `urlencode` para
  query; `HTTPError` → excepción propia con `status` y `body`.
- `__init__.py` expone `create_{snake}(config: dict | None = None)` con `execute(params: dict)`.
- Prueba `unittest` del DTO + mapper con el ejemplo como dato.
