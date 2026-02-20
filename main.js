import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import TileWMS from 'ol/source/TileWMS';
import OSM from 'ol/source/OSM';
import {fromLonLat} from 'ol/proj'; 

const estados = 'geonode:user_estado_com_contagem'


const camada_estados = new TileLayer({
  source: new TileWMS({
    url: 'http://localhost:8180/geoserver/wms',
    params: {
      'LAYERS': estados, 
      'TILED': true,
      'VERSION': '1.1.1',
    },
    serverType: 'geoserver',
    crossOrigin: 'anonymous', 
  }),
});

const map = new Map({
  target: 'map',
  layers: [
    new TileLayer({ source: new OSM() }),
    camada_estados
  ],
  view: new View({
    center: fromLonLat([-47.89, -15.79]), 
    zoom: 4,
  }),
});

const btn_par = document.getElementById('btn_s');
const btn_limpar = document.getElementById('btn_limpar');
const btn_qtd = document.getElementById('btn_qtd_mn')


btn_qtd.addEventListener('click', () =>{
  const valor_municipios = document.getElementById('qtd_slider').value
  const filtro_qtd = `mn_qtd <= ${valor_municipios}`

 const sld = `
    <?xml version="1.0" encoding="UTF-8"?>
    <StyledLayerDescriptor version="1.0.0" 
      xmlns="http://www.opengis.net/sld" 
      xmlns:ogc="http://www.opengis.net/ogc" 
      xmlns:se="http://www.opengis.net/se" 
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <NamedLayer>
        <Name>${estados}</Name>
        <UserStyle>
          <FeatureTypeStyle>
            <Rule>
              <PolygonSymbolizer>
                <Fill>
                  <CssParameter name="fill">#0000FF</CssParameter>
                  <CssParameter name="fill-opacity">0.5</CssParameter> 
                </Fill>
                <Stroke>
                  <CssParameter name="stroke">#000000</CssParameter>
                  <CssParameter name="stroke-width">1</CssParameter>
                </Stroke>
              </PolygonSymbolizer>
              <TextSymbolizer>
                <Label>
                  <ogc:PropertyName>mn_qtd</ogc:PropertyName>
                </Label>
                <Font>
                  <CssParameter name="font-family">Arial</CssParameter>
                  <CssParameter name="font-size">14</CssParameter>
                  <CssParameter name="font-weight">bold</CssParameter>
                </Font>
                <LabelPlacement>
                  <PointPlacement>
                    <AnchorPoint>
                      <AnchorPointX>0.5</AnchorPointX>
                      <AnchorPointY>0.5</AnchorPointY>
                    </AnchorPoint>
                  </PointPlacement>
                </LabelPlacement>
                <Halo>
                  <Radius>2</Radius>
                  <Fill>
                    <CssParameter name="fill">#FFFFFF</CssParameter>
                  </Fill>
                </Halo>
                <Fill>
                  <CssParameter name="fill">#000000</CssParameter>
                </Fill>
              </TextSymbolizer>
            </Rule>
          </FeatureTypeStyle>
        </UserStyle>
      </NamedLayer>
    </StyledLayerDescriptor>
  `.trim();
  camada_estados.getSource().updateParams({
    'CQL_FILTER': filtro_qtd,    
    'SLD_BODY': sld,  
    'TIME': Date.now()         
  });

  const titulo = `Estados com até ${valor_municipios} municípios`;
  gerarTabela(filtro_qtd, titulo, 'quantidade');
})

btn_par.addEventListener('click', () => {
  const filtro_nome = "nm_uf ILIKE '%S%'"

 const sld = `
    <?xml version="1.0" encoding="UTF-8"?>
    <StyledLayerDescriptor version="1.0.0" 
      xmlns="http://www.opengis.net/sld" 
      xmlns:ogc="http://www.opengis.net/ogc" 
      xmlns:se="http://www.opengis.net/se" 
      xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
      <NamedLayer>
        <Name>${estados}</Name>
        <UserStyle>
          <FeatureTypeStyle>
            <Rule>
              <PolygonSymbolizer>
                <Fill>
                  <CssParameter name="fill">#FF0000</CssParameter>
                  <CssParameter name="fill-opacity">0.5</CssParameter> 
                </Fill>
                <Stroke>
                  <CssParameter name="stroke">#000000</CssParameter>
                  <CssParameter name="stroke-width">1</CssParameter>
                </Stroke>
              </PolygonSymbolizer>
              <TextSymbolizer>
                <Label>
                  <ogc:PropertyName>nm_uf</ogc:PropertyName>
                </Label>
                <Font>
                  <CssParameter name="font-family">Arial</CssParameter>
                  <CssParameter name="font-size">14</CssParameter>
                  <CssParameter name="font-weight">bold</CssParameter>
                </Font>
                <LabelPlacement>
                  <PointPlacement>
                    <AnchorPoint>
                      <AnchorPointX>0.5</AnchorPointX>
                      <AnchorPointY>0.5</AnchorPointY>
                    </AnchorPoint>
                  </PointPlacement>
                </LabelPlacement>
                <Halo>
                  <Radius>2</Radius>
                  <Fill>
                    <CssParameter name="fill">#FFFFFF</CssParameter>
                  </Fill>
                </Halo>
                <Fill>
                  <CssParameter name="fill">#000000</CssParameter>
                </Fill>
              </TextSymbolizer>
            </Rule>
          </FeatureTypeStyle>
        </UserStyle>
      </NamedLayer>
    </StyledLayerDescriptor>
  `.trim();

  camada_estados.getSource().updateParams({
    'CQL_FILTER': filtro_nome,    
    'SLD_BODY': sld,  
    'TIME': Date.now()         
  });

  const titulo = "Estados contendo a letra 'S'";
  gerarTabela(filtro_nome, titulo, 'nome');
});

btn_limpar.addEventListener('click', () => {
  camada_estados.getSource().updateParams({
    'CQL_FILTER': null, 
    'SLD_BODY': null
  });

  const resultados = document.getElementById('results');
  if (resultados) {
    resultados.innerHTML = ''; 
  }
});

async function gerarTabela(filtro, titulo, tipo) {
  const resultados = document.getElementById('results');

  const wfsUrl = `http://localhost:8180/geoserver/wfs?service=WFS&version=1.0.0&request=GetFeature&typeName=${estados}&outputFormat=application/json&cql_filter=${encodeURIComponent(filtro)}`;

  try {
    const resposta = await fetch(wfsUrl);
    const dados = await resposta.json();
    const feicoes = dados.features;

    if (!feicoes || feicoes.length === 0) {
      resultados.innerHTML = `<p>Nenhum estado encontrado para este filtro.</p>`;
      return;
    }

    let tabela = `<h3>${titulo}</h3>`;
    tabela += `<table border="1" style="border-collapse: collapse; width: 100%; text-align: left;">`;
    tabela += `<tr style="background-color: #ddd;">`;
    
    if (tipo === 'nome') {
      tabela += `<th style="padding: 8px;">Nome do Estado</th>`;
    } else if (tipo === 'quantidade') {
      tabela += `<th style="padding: 8px;">Nome do Estado</th>`;
      tabela += `<th style="padding: 8px;">Nº de Municípios</th>`;
    }
    tabela += `</tr>`;

    feicoes.forEach(f => {
      const nome = f.properties.nm_uf; 
      const qtd = f.properties.mn_qtd;

      tabela += `<tr>`;
      if (tipo === 'nome') {
        tabela += `<td style="padding: 8px;">${nome}</td>`;
      } else if (tipo === 'quantidade') {
        tabela += `<td style="padding: 8px;">${nome}</td>`;
        tabela += `<td style="padding: 8px;">${qtd}</td>`;
      }
      tabela += `</tr>`;
    });

    tabela += `</table>`;
    
    resultados.innerHTML = tabela;

  } catch (erro) {
    console.error("Erro ao puxar dados WFS:", erro);
    resultados.innerHTML = '<p style="color: red;">Erro ao carregar a tabela. Verifique o console.</p>';
  }
}