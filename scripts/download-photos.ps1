# Descarga las fotografias de stock (Unsplash, licencia libre) en formato WebP local.
# Uso: powershell -ExecutionPolicy Bypass -File scripts/download-photos.ps1
$ErrorActionPreference = 'Stop'
$outDir = Join-Path $PSScriptRoot '..\public\images\photos'
New-Item -ItemType Directory -Path $outDir -Force | Out-Null

$photos = [ordered]@{
  'gastronomia-plato'      = '1504674900247-0877df9cc836'
  'gastronomia-restaurante'= '1414235077428-338989a2e8c0'
  'gastronomia-pizza'      = '1565299624946-b28f40a0ae38'
  'gastronomia-cafe'       = '1509042239860-f550ce710b93'
  'gastronomia-cafeteria'  = '1554118811-1e0d58224f24'
  'pasteleria-torta'       = '1578985545062-69928b1d9587'
  'pasteleria-cupcakes'    = '1563729784474-d77dbb933a9e'
  'pasteleria-galletas'    = '1499636136210-6f4ee915583e'
  'pasteleria-pan'         = '1509440159596-0249088772ff'
  'pasteleria-postre'      = '1551024506-0bccd828d307'
  'moda-tienda'            = '1441986300917-64674bd600d8'
  'moda-polera'            = '1521572163474-6864f9cf17ab'
  'moda-perchero'          = '1434389677669-e08b4cac3105'
  'moda-zapatilla'         = '1542291026-7eec264c27ff'
  'moda-vestido'           = '1595777457583-95e059d581b8'
  'belleza-maquillaje'     = '1522335789203-aabd1fc54bc9'
  'belleza-salon'          = '1560066984-138dadb4c035'
  'belleza-skincare'       = '1570172619644-dfd03ed5d881'
  'belleza-cosmeticos'     = '1596462502278-27bfdc403348'
  'belleza-spa'            = '1540555700478-4be289fbecef'
  'artesania-ceramica'     = '1565193566173-7a0ee3dbe261'
  'artesania-alfareria'    = '1493106641515-6b5631de4bb9'
  'artesania-arte'         = '1513364776144-60967b0f800f'
  'artesania-manual'       = '1452860606245-08befc0ff44b'
  'hogar-interior'         = '1513519245088-0e12902e5a38'
  'hogar-deco'             = '1586023492125-27b2c045efd7'
  'hogar-velas'            = '1603006905003-be475563bc59'
  'hogar-plantas'          = '1485955900006-10f4d324d411'
  'tecnologia-circuito'    = '1518770660439-4636190af475'
  'tecnologia-gadgets'     = '1498049794561-7780e7231661'
  'tecnologia-laptop'      = '1517336714731-489689fd1ca8'
  'tecnologia-reparacion'  = '1588872657578-7efd1f1555ed'
  'mascotas-perros'        = '1548199973-03cce0bbc87b'
  'mascotas-cachorro'      = '1517849845537-4d257902454a'
  'mascotas-gato'          = '1514888286974-6c03e2ca1dba'
  'mascotas-grooming'      = '1583337130417-3346a1be7dee'
  'regalos-caja'           = '1549465220-1a8b9238cd48'
  'regalos-detalle'        = '1544816155-12df9643f363'
  'regalos-flores'         = '1512909006721-3d6018887383'
  'regalos-sorpresa'       = '1513885535751-8b9238bd345a'
  'eventos-matrimonio'     = '1519225421980-715cb0215aed'
  'eventos-fiesta'         = '1464366400600-7168b8af9bc3'
  'eventos-globos'         = '1530103862676-de8c9debad1d'
  'eventos-mesa'           = '1511578314322-379afb476865'
  'salud-yoga'             = '1544367567-0f2fcb009e0b'
  'salud-bienestar'        = '1505576399279-565b52d4ac71'
  'salud-comida'           = '1540420773420-3366772f4999'
  'salud-spa'              = '1512290923902-8a9f81dc236c'
  'servicios-reunion'      = '1454165804606-c3d57bc86b40'
  'servicios-oficina'      = '1497366216548-37526070297c'
  'servicios-equipo'       = '1556761175-b413da4baf72'
  'servicios-analitica'    = '1460925895917-afdab827c52f'
  'educacion-clase'        = '1503676260728-1c00da094a0b'
  'educacion-libros'       = '1497633762265-9d179a990aa6'
  'educacion-profesora'    = '1509062522246-3755977927d7'
  'educacion-musica'       = '1511379938547-c1f69419868d'
  'turismo-montana'        = '1469474968028-56623f02e42e'
  'turismo-playa'          = '1507525428034-b723cf961d3e'
  'turismo-lago'           = '1476514525535-07fb3b4ae5f1'
  'turismo-viaje'          = '1528164344705-47542687000d'
  'deportes-gimnasio'      = '1517836357463-d25dfeac3438'
  'deportes-running'       = '1461896836934-ffe607ba8211'
  'deportes-ciclismo'      = '1517649763962-0c623066013b'
  'deportes-basquet'       = '1546519638-68e109498ffc'
  'construccion-obra'      = '1503387762-592deb58ef4e'
  'construccion-herramientas' = '1581244277943-fe4a9c777189'
  'construccion-electricidad' = '1621905251189-08b45d6a269e'
  'construccion-jardin'    = '1416879595882-3373a0480b5b'
  'comercio-tienda'        = '1472851294608-062f824d29cc'
  'comercio-almacen'       = '1534723452862-4c874018d66d'
  'comercio-verduras'      = '1488459716781-31db52582fe9'
  'comercio-libreria'      = '1507842217343-583bb7270b66'
  'comercio-jugueteria'    = '1566576912321-d58ddd7a6088'
}

$ok = 0
$failed = @()
foreach ($name in $photos.Keys) {
  $target = Join-Path $outDir "$name.webp"
  if (Test-Path $target) { $ok++; continue }
  $id = $photos[$name]
  $uri = "https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&h=675&q=68&fm=webp"
  & curl.exe -L --fail --silent --show-error --max-time 45 -o $target $uri
  if ($LASTEXITCODE -eq 0 -and (Test-Path $target) -and (Get-Item $target).Length -gt 5000) {
    $ok++
  } else {
    if (Test-Path $target) { Remove-Item $target -Force }
    $failed += $name
  }
}
Write-Output "Fotografias descargadas: $ok / $($photos.Count)"
if ($failed.Count -gt 0) { Write-Output ("Fallidas: " + ($failed -join ', ')); exit 1 }
