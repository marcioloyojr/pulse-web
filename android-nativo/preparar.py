# Ajusta o projeto Android gerado pelo Capacitor: contador de passos, permissões e assinatura fixa.
import os, re, shutil, sys
base = os.path.dirname(os.path.abspath(__file__))
app = os.path.join(base, 'android', 'app')
java = os.path.join(app, 'src', 'main', 'java', 'app', 'pulse', 'treino')
os.makedirs(java, exist_ok=True)
for f in ['StepStore.java', 'StepWorker.java', 'StepCounterPlugin.java', 'GpsStore.java', 'GpsService.java', 'GpsTrackPlugin.java', 'MainActivity.java']:
    shutil.copy(os.path.join(base, 'nativo', f), os.path.join(java, f))

# ícone do app (O4): substitui os ícones padrão do Capacitor
res_src = os.path.join(base, 'nativo', 'res')
if os.path.isdir(res_src):
    for root, dirs, files in os.walk(res_src):
        rel = os.path.relpath(root, res_src)
        dst = os.path.join(app, 'src', 'main', 'res', rel)
        os.makedirs(dst, exist_ok=True)
        for f in files:
            shutil.copy(os.path.join(root, f), os.path.join(dst, f))

man = os.path.join(app, 'src', 'main', 'AndroidManifest.xml')
s = open(man, encoding='utf-8').read()
perms = ['android.permission.ACTIVITY_RECOGNITION', 'android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED',
         'android.permission.ACCESS_FINE_LOCATION', 'android.permission.ACCESS_COARSE_LOCATION', 'android.permission.FOREGROUND_SERVICE',
         'android.permission.FOREGROUND_SERVICE_LOCATION', 'android.permission.WAKE_LOCK']
add = ''.join('    <uses-permission android:name="%s" />\n' % p for p in perms if p not in s)
s = s.replace('</manifest>', add + '</manifest>')
# serviço que grava o GPS com a tela desligada (tipo "location", exigido no Android 14+)
if 'GpsService' not in s:
    s = s.replace('</application>', '        <service android:name=".GpsService" android:exported="false" android:foregroundServiceType="location" />\n    </application>', 1)
open(man, 'w', encoding='utf-8').write(s)

gr = os.path.join(app, 'build.gradle')
g = open(gr, encoding='utf-8').read()
if 'androidx.work:work-runtime' not in g:
    g = re.sub(r'dependencies\s*\{', 'dependencies {\n    implementation "androidx.work:work-runtime:2.10.0"', g, count=1)
# cada compilação ganha um número de versão maior, para o Android aceitar o APK novo por cima do antigo
run = int(os.environ.get('GITHUB_RUN_NUMBER', '1') or 1)
g = re.sub(r'versionCode\s+\d+', 'versionCode ' + str(run + 100), g)  # +100: fica acima das versões montadas no repositório antigo
g = re.sub(r'versionName\s+"[^"]*"', 'versionName "2.' + str(run) + '"', g)
if 'signingConfigs' not in g:
    sign = """
    signingConfigs {
        pulse {
            storeFile file('../../pulse.keystore')
            storePassword 'pulse-android'
            keyAlias 'pulse'
            keyPassword 'pulse-android'
        }
    }
"""
    g = re.sub(r'android\s*\{', 'android {' + sign, g, count=1)
    g = re.sub(r'buildTypes\s*\{', 'buildTypes {\n        debug {\n            signingConfig signingConfigs.pulse\n        }', g, count=1)
open(gr, 'w', encoding='utf-8').write(g)

# runtime do Capacitor para apps sem empacotador (dá acesso aos plugins: passos e notificações)
rt = os.path.join(base, 'node_modules', '@capacitor', 'core', 'dist', 'capacitor.js')
www_dir = os.path.join(base, 'www')
if os.path.exists(rt):
    shutil.copy(rt, os.path.join(www_dir, 'capacitor.js'))
    h = open(os.path.join(www_dir, 'index.html'), encoding='utf-8').read()
    if 'capacitor.js' not in h:
        h = h.replace('<title>Pulse</title>', '<title>Pulse</title>\n<script src="capacitor.js"></script>', 1)
        open(os.path.join(www_dir, 'index.html'), 'w', encoding='utf-8').write(h)
else:
    print('aviso: capacitor.js não encontrado; os plugins usarão a ponte nativa direta')

# no app nativo não usamos o service worker do site
idx = os.path.join(app, 'src', 'main', 'assets', 'public', 'index.html')
www = os.path.join(base, 'www', 'index.html')
for p in [www, idx]:
    if os.path.exists(p):
        h = open(p, encoding='utf-8').read().replace("if ('serviceWorker' in navigator)", "if ('serviceWorker' in navigator && !window.Capacitor)")
        open(p, 'w', encoding='utf-8').write(h)
print('projeto Android ajustado')
