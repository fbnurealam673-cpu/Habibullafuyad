// Page-builder block types. Used by the admin builder (editor) and by the public site (renderer).
const AL=['align','Alignment','select',[['left','Left'],['center','Center'],['right','Right']]];
const YN=[['0','No'],['1','Yes']];
export const COMMON=[['bg','Background color','color'],['color','Text color','color'],['py','Space above / below','select',[['none','None'],['sm','Small'],['md','Medium'],['lg','Large']]]];
export const BLOCKS={
  hero:{label:'Hero banner',icon:'🖼',def:{title:'Page title',sub:'Write a short description here.',image:'',btn:'',link:'',height:'md',align:'center',overlay:'50',py:'none'},
    fields:[['title','Title','text'],['sub','Subtitle','textarea'],['image','Background image','image'],['btn','Button text (optional)','text'],['link','Button link','text'],['height','Height','select',[['sm','Small'],['md','Medium'],['lg','Large']]],AL,['overlay','Dark overlay on image (0-90)','number']]},
  heading:{label:'Heading',icon:'🔤',def:{text:'Section heading',sub:'',align:'center',py:'sm'},fields:[['text','Heading','text'],['sub','Sub heading','text'],AL]},
  text:{label:'Text',icon:'📝',def:{text:'Write your text here. Leave an empty line to start a new paragraph.',align:'left',size:'md',py:'sm'},fields:[['text','Text','textarea'],AL,['size','Text size','select',[['sm','Small'],['md','Normal'],['lg','Large']]]]},
  image:{label:'Image',icon:'🏞',def:{src:'',alt:'',width:'wide',round:'1',link:'',py:'sm'},fields:[['src','Image','image'],['alt','Image description','text'],['width','Width','select',[['full','Full width'],['wide','Wide'],['half','Half']]],['round','Rounded corners','select',YN],['link','Link (optional)','text']]},
  split:{label:'Image + text',icon:'◧',def:{image:'',title:'Title',text:'Describe your idea here.',btn:'',link:'',reverse:'0',py:'md'},fields:[['image','Image','image'],['title','Title','text'],['text','Text','textarea'],['btn','Button text (optional)','text'],['link','Button link','text'],['reverse','Image on the right','select',YN]]},
  contact:{label:'Contact info',icon:'☎',def:{title:'Get in touch',sub:'We are happy to help you. Call, message or visit us.',phone:'',email:'',whatsapp:'',address:'',hours:'Sat - Thu, 10:00 AM - 8:00 PM',image:'',map:'',py:'md'},
    fields:[['title','Title','text'],['sub','Text','textarea'],['phone','Phone (empty = from Appearance settings)','text'],['email','Email (empty = from Appearance settings)','text'],['whatsapp','WhatsApp number (optional)','text'],['address','Address (empty = from Appearance settings)','textarea'],['hours','Opening hours (optional)','text'],['image','Side image','image'],['map','Google Map embed link (optional)','text']]},
  cards:{label:'Icon cards',icon:'▦',def:{title:'Why choose us',cols:'3',items:[{icon:'⭐',title:'Quality',text:'Short text'},{icon:'🚚',title:'Delivery',text:'Short text'},{icon:'💬',title:'Support',text:'Short text'}],py:'md'},
    fields:[['title','Title','text'],['cols','Columns','select',[['2','2'],['3','3'],['4','4']]],['items','Cards','items',[['icon','Icon / emoji','text'],['title','Title','text'],['text','Text','textarea']],{icon:'⭐',title:'New card',text:''}]]},
  products:{label:'Products grid',icon:'🛍',def:{title:'Our products',cat:'',count:'8',cols:'4',more:'1',py:'md'},fields:[['title','Title','text'],['cat','Category','cat'],['count','How many products','number'],['cols','Columns','select',[['3','3'],['4','4'],['5','5']]],['more','Show "View all" button','select',YN]]},
  productlist:{label:'All products + search',icon:'🔎',def:{title:'All products',sub:'Search or choose a category.',cols:'4',py:'md'},fields:[['title','Title','text'],['sub','Text','text'],['cols','Columns','select',[['3','3'],['4','4'],['5','5']]]]},
  faq:{label:'FAQ',icon:'❓',def:{title:'Frequently asked questions',items:[{q:'Question?',a:'Answer.'}],py:'md'},fields:[['title','Title','text'],['items','Questions','items',[['q','Question','text'],['a','Answer','textarea']],{q:'New question?',a:''}]]},
  button:{label:'Button',icon:'🔘',def:{text:'Click here',link:'/',align:'center',style:'solid',py:'sm'},fields:[['text','Button text','text'],['link','Link','text'],AL,['style','Style','select',[['solid','Solid'],['outline','Outline']]]]},
  cta:{label:'Call to action',icon:'📣',def:{title:'Ready to start?',sub:'Join us today.',btn:'Get started',link:'/register',py:'md'},fields:[['title','Title','text'],['sub','Text','text'],['btn','Button text','text'],['link','Button link','text']]},
  spacer:{label:'Spacer',icon:'↕',def:{h:'40'},fields:[['h','Height (px)','number']]},
};
export const TYPES=Object.keys(BLOCKS);
