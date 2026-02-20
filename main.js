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
  const filtro = `mn_qtd <= ${valor_municipios}`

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
                  <CssParameter name="fill-opacity">0.3</CssParameter> 
                </Fill>
                <Stroke>
                  <CssParameter name="stroke">#000000</CssParameter>
                  <CssParameter name="stroke-width">1</CssParameter>
                </Stroke>
              </PolygonSymbolizer>
            </Rule>
          </FeatureTypeStyle>
        </UserStyle>
      </NamedLayer>
    </StyledLayerDescriptor>
  `.trim();
  camada_estados.getSource().updateParams({
    'CQL_FILTER': filtro,    
    'SLD_BODY': sld,  
    'TIME': Date.now()         
  });
})

btn_par.addEventListener('click', () => {
  const filtro = "nm_uf ILIKE '%S%'"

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
                  <CssParameter name="fill-opacity">0.3</CssParameter> 
                </Fill>
                <Stroke>
                  <CssParameter name="stroke">#000000</CssParameter>
                  <CssParameter name="stroke-width">1</CssParameter>
                </Stroke>
              </PolygonSymbolizer>
            </Rule>
          </FeatureTypeStyle>
        </UserStyle>
      </NamedLayer>
    </StyledLayerDescriptor>
  `.trim();

  camada_estados.getSource().updateParams({
    'CQL_FILTER': filtro,    
    'SLD_BODY': sld,  
    'TIME': Date.now()         
  });
});

btn_limpar.addEventListener('click', () => {
  camada_estados.getSource().updateParams({
    'CQL_FILTER': null, 
    'SLD_BODY': null
  });
  
  console.log("Filtro removido. Mostrando tudo.");
});