import { createFileRoute } from '@tanstack/react-router';
import { GhostWorkspace,workspaceSearch } from '@/components/ghost-workspace';
export const Route=createFileRoute('/modelos')({
 validateSearch:workspaceSearch,
 head:()=>({meta:[{title:'Modelos de propostas · GhostAi'},{name:'description',content:'Sua central de prospecção comercial. Campanhas organizadas e resultados reais.'},{property:'og:title',content:'Modelos de propostas · GhostAi'},{property:'og:description',content:'Prospecção inteligente. Resultados reais.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Page,
});
function Page(){const search=Route.useSearch();const navigate=Route.useNavigate();return <GhostWorkspace section="templates" search={search} onSearch={value=>{void navigate({to:'.',search:prev=>({...prev,...value})});}}/>;}
