# Guía de publicación en GitHub

Esta guía documenta el procedimiento seguro utilizado para publicar el proyecto sin incluir secretos ni datos locales.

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

## 2. Comprobar el repositorio remoto

El destino de esta entrega es `https://github.com/RodrigoRicse/sumaq-nosql`. Antes del primer envío se debe comprobar su rama principal y si contiene historial.

## 3. Rama principal

La publicación final utiliza `main`. Si la copia local todavía usa `master`:

```powershell
git branch -m master main
```

## 4. Agregar y comprobar el remoto

```powershell
git remote add origin https://github.com/RodrigoRicse/sumaq-nosql.git
git remote -v
```

## 5. Publicar

```powershell
git push -u origin main
```

La autenticación debe realizarse mediante el mecanismo seguro configurado por Git Credential Manager o una clave SSH; no escriba tokens dentro del repositorio.

## 6. Obtener el enlace

Después del `push`, compruebe que `main` siga el remoto, que `git status` esté limpio y que el commit final sea visible en GitHub. Nunca use `force push` para esta entrega.
