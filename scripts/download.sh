#!/bin/sh
set -eu
mkdir -p raw
get() {
  if [ ! -s "raw/$1" ]; then
    curl -fLsS --retry 2 -o "raw/$1.part" "$2"
    mv "raw/$1.part" "raw/$1"
  fi
}
get niot.zip 'https://dataverse.nl/api/access/datafile/199099'
get wir01.xlsx 'https://unctad.org/system/files/non-official-document/wir26_tab01.xlsx'
get wir02.xlsx 'https://unctad.org/system/files/non-official-document/wir26_tab02.xlsx'
get fdi.csv 'https://sdmx.oecd.org/public/rest/data/OECD.DAF.INV,DSD_FDI@DF_FDI_FLOW_CTRY,/.T_FA_F.USD_EXC.DI.NET_FDI.ALL.D.S1..IMC._T.A.CTRY_IND?format=csvfile'
get gdp.csv 'https://ourworldindata.org/grapher/gdp-maddison-project-database.csv'
get percap.csv 'https://ourworldindata.org/grapher/gdp-per-capita-maddison-project-database.csv'
get metro.json 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/met_10r_3gdp?lang=en&unit=MIO_EUR'
get geo.zip 'https://download.geonames.org/export/dump/cities15000.zip'
get cpi 'https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1800-'
get euro 'https://fred.stlouisfed.org/graph/fredgraph.csv?id=AEXUSEU'
if [ ! -s raw/gbp ]; then
  curl -fLsS --data 'year_source=1827&year_result=2014' https://www.measuringworth.com/datasets/exchangepound/result.php -o raw/gbp
fi
for n in 1 2 3; do
  get "trade$n.xlsx" "https://www.cepii.fr/DATA_DOWNLOAD/TRADHIST/TRADHIST_BITRADE_BITARIFF_${n}.xlsx"
done
python3 scripts/sec.py
if [ "${ATLAS_RANKINGS:-0}" = 1 ]; then
get cities500.zip 'https://download.geonames.org/export/dump/cities500.zip'
get oxcities 'https://www.oxfordeconomics.com/wp-content/themes/generatepress_child/blockstudio/oe-gci-globe-index/data/city-positions.json'
for y in 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26; do
  if [ ! -s "raw/list$y.gz" ]; then
    get "list$y" "https://www.forbes.com/forbesapi/org/global2000/20$y/position/true.json?limit=2000"
    sleep 1
  fi
done
fi
python3 scripts/cache.py
