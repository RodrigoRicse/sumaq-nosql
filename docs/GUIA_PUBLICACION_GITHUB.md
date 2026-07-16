# Guía de publicación futura en GitHub

Esta guía es informativa. El Hito 4 no creó un remoto ni ejecutó `push`.

## 1. Comprobar el repositorio

```powershell
.\powershell\final-audit.ps1
git status
git log --oneline --decorate -5
```

Confirme que `.env`, keyfiles, logs y datos de volúmenes no estén rastreados:

```powershell
git check-ignore .env
git ls-files | Select-String -Pattern 'keyfile|\.key$|\.log$|WiredTiger|\.wt$'
```

Revise manualmente el contenido preparado antes de publicar:

```powershell
git diff --check
git grep -n -i -E 'password\s*=|secret\s*=|api[_-]?key\s*='
```

## 2. Crear el repositorio

Cuando informe y PPTX estén terminados, cree el repositorio desde la interfaz web de GitHub. Para un trabajo académico con datos ficticios y sin secretos puede usarse un repositorio público; si la institución limita la difusión, use uno privado.

No inicialice el remoto con README o `.gitignore` si ya existen localmente.

## 3. Rama principal opcional

El repositorio local usa `master`. Si se decide utilizar `main`:

```powershell
git branch -m master main
```

## 4. Agregar y comprobar el remoto

Sustituya la URL por la del repositorio recién creado:

```powershell
git remote add origin https://github.com/USUARIO/sumaq-nosql.git
git remote -v
```

## 5. Publicar

Para `main`:

```powershell
git push -u origin main
```

Para conservar `master`:

```powershell
git push -u origin master
```

La autenticación debe realizarse mediante el mecanismo seguro configurado por Git Credential Manager o una clave SSH; no escriba tokens dentro del repositorio.

## 6. Obtener el enlace

Después del `push`, copie la URL visible en el navegador y compruebe desde una sesión privada que la visibilidad sea la esperada. Añada ese enlace al informe y a la presentación final.
