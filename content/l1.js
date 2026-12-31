// 听力仿真 1（原创题）
window.LISTEN=window.LISTEN||[];
LISTEN.push({id:'L1',name:'听力仿真 1',parts:[
{f:'l1p1',title:'艺术中心课程咨询',scene:'生活对话',groups:[
 {t:'gap',ins:'Complete the form. Write ONE WORD AND/OR A NUMBER for each answer.',html:`<h4>Millbrook Arts Centre: course enquiry</h4>
<ul><li>Course: Wheel Pottery for {{1}}</li><li>Start date: {{2}} February</li><li>Maximum group size: {{3}} people</li><li>Bring: an old {{4}} to wear</li><li>Price if booked this month: £{{5}}</li></ul>`},
 {t:'gap',ins:'Complete the form. Write ONE WORD AND/OR A NUMBER for each answer.',html:`<ul><li>Not included in the price: {{6}}</li><li>Name: Daniel {{7}}</li><li>Mobile: 07700 {{8}}</li><li>Heard about the centre from: a {{9}}</li><li>Best free parking: behind the {{10}}</li></ul>`}],
 ans:{1:'improvers',2:'23|23rd|twenty-third|23 rd',3:'8|eight',4:'shirt',5:'145',6:'glazes|glaze',7:'hartigan',8:'900417|900 417',9:'neighbour|neighbor',10:'library'},
 exp:{1:'他两年前学过初级班，所以推荐 Improvers。beginners 是干扰。拼写注意结尾的 s。',2:'先说 16 号，but 之后改成 23 号。听力里 “was going to be” 几乎总是预告后面要改。',3:'10 是转盘数量，15 是他上次的班，答案是 never take more than eight。',4:'apron 和 towel 中心都有，不用带。',5:'原价 160，早鸟价 145，题干限定 booked this month。',6:'clay、tools 包含在内，烧制不收费，only thing that’s extra is the glazes。',7:'逐字母拼读。g 和 j、i 和 e 是中国考生最容易混的。',8:'double 表示重复两次，oh 就是 0。',9:'website 和 posters 都被 Neither 否定了。英式拼写 neighbour，美式 neighbor 也算对。',10:'中心的车位给员工，车站旁边的要收费，图书馆后面六点后免费。'}},
{f:'l1p2',title:'自然保护区志愿者说明',scene:'生活独白',groups:[
 {t:'mc',ins:'Choose the correct letter, A, B or C.',q:[
 {n:11,s:'The lake at Fenwick Marsh was originally',o:['part of a farm.','a place where clay was dug.','built to supply water to houses.']},
 {n:12,s:'Who owns the reserve now?',o:['the local council','a national charity','local residents']},
 {n:13,s:'What would the manager like visitors to do?',o:['come at different times of year','come in larger numbers','stay on the main paths']},
 {n:14,s:'This spring, volunteers are mainly needed to',o:['guide school groups.','clear waterways.','count birds.']},
 {n:15,s:'What benefit do volunteers now receive?',o:['free training','travel costs','lunch']}]},
 {t:'match',ins:'Label the map. Choose the correct letter, A–H, for each place.',map:'fen',opts:{A:'',B:'',C:'',D:'',E:'',F:'',G:'',H:''},q:[{n:16,s:'tool store'},{n:17,s:'bird hide'},{n:18,s:'picnic area'},{n:19,s:'tree nursery'},{n:20,s:'wildflower meadow'}]}],
 ans:{11:'B',12:'C',13:'A',14:'B',15:'A',16:'C',17:'F',18:'A',19:'G',20:'B'},
 exp:{11:'the hole they dug the clay out of。farm 和 houses 都在原文出现过，但说的是别的时期。',12:'doesn’t belong to the council, or to a national charity，前两项被直接否定。',13:'他明说不想增加人数，希望大家 at quieter times of the year。',14:'guiding school parties 现在由付费员工做；clearing the ditches = clear waterways，ditch 是水沟。',15:'travel costs 用 can’t any longer 否定，lunch 用 used to 否定。',16:'从游客中心向左走到底，左下角。D 是停车场旁的配电小屋，是干扰。',17:'湖的西侧，水边，向东看湖。',18:'沿湖往北到河边，紧挨着 footbridge。H 是西边的树丛，因为苍鹭筑巢不能去。',19:'湖的另一侧，与观鸟屋隔湖相对。',20:'从游客中心向右走到底的角落。'}},
{f:'l1p3',title:'食物浪费研究项目',scene:'学术讨论',groups:[
 {t:'mc',ins:'Choose the correct letter, A, B or C.',q:[
 {n:21,s:'Why did the students choose their topic?',o:['They were worried about the environment.','They wanted to test how reliable self-reporting is.','Their tutor had published work on it.']},
 {n:22,s:'How did they find participants?',o:['by putting up notices','by asking friends','by choosing kitchens at random']},
 {n:23,s:'What did the daily figures show about people being observed?',o:['It changed their behaviour only briefly.','It had no effect at any time.','It made them give up the diary.']},
 {n:24,s:'Which result surprised the students?',o:['Everyone underestimated their waste.','People who cooked in groups were the least accurate.','The people who wasted most were the least accurate.']},
 {n:25,s:'What does the tutor advise about the timing of the study?',o:['repeating the study next term','leaving it out of the report','explaining how it may have affected the results']}]},
 {t:'match',ins:'What does each section of the report need? Choose FIVE answers from the box.',opts:{A:'a diagram',B:'a shorter text',C:'definitions of terms',D:'more recent sources',E:'practical suggestions',F:'removal of interpretation',G:'more tables'},q:[{n:26,s:'introduction'},{n:27,s:'literature review'},{n:28,s:'method'},{n:29,s:'results'},{n:30,s:'conclusion'}]}],
 ans:{21:'B',22:'C',23:'A',24:'B',25:'C',26:'C',27:'D',28:'A',29:'F',30:'E'},
 exp:{21:'环保是 what everyone assumes，but actually 之后才是真正原因：whether self-reporting can be trusted。',22:'notices 是原计划，后来放弃；picked twenty at random。',23:'前三天下降，之后恢复：a dip for the first three days, and then it went back up。',24:'低估是 expected 的；没料到的是一起做饭的人错得最厉害。注意 It wasn’t … It was … 句型。',25:'重做没时间；don’t hide it. Say so clearly。',26:'Oliver 担心太长，但导师说长度没问题，缺的是术语定义。',27:'很多是 1990 年代的，I’ll look for some newer ones。',28:'文字不动，画一条 timeline = a diagram。',29:'把 “why” 挪到讨论部分，即去掉解释。',30:'Practical recommendations are exactly what’s missing。'}},
{f:'l1p4',title:'海藻养殖',scene:'学术讲座',groups:[
 {t:'gap',ins:'Complete the notes. Write ONE WORD ONLY for each answer.',html:`<h4>Seaweed farming</h4><p><b>Background</b></p><ul><li>In Scotland and Ireland, seaweed was used to improve poor {{31}}</li><li>Japan: seaweed was first seen growing on {{32}} fences in the sea</li><li>Before 1949 it was known as the {{33}} crop because harvests were unpredictable</li><li>Drew-Baker found that part of the plant’s life is spent inside {{34}}</li></ul>
<p><b>Modern method</b></p><ul><li>Young plants are grown on string, which is wound around {{35}}</li><li>Kelp is harvested in spring, before small animals settle on it</li><li>For many small farms the biggest expense is {{36}} the crop</li></ul>
<p><b>Uses</b></p><ul><li>Thickening ice cream; an ingredient of {{37}}</li><li>Making packaging that breaks down quickly</li><li>Cattle feed: may reduce the {{38}} cows produce, but results vary</li></ul>
<p><b>Environmental effects and the future</b></p><ul><li>Benefit: takes in {{39}} that comes from farmland</li><li>Risks: blocks light; disease spreads quickly</li><li>Main obstacle in Europe: obtaining a {{40}}</li></ul>`}],
 ans:{31:'soil',32:'bamboo',33:'gambler’s|gamblers|gambler\'s|gambler',34:'shells|shell',35:'ropes|rope',36:'drying',37:'toothpaste',38:'methane',39:'nitrogen',40:'licence|license'},
 exp:{31:'thin, sandy soil 对应 poor soil。',32:'bamboo fences that had been put in the bay to hold fish。',33:'people simply called it the gambler’s crop，赌徒的作物。',34:'a tiny organism living inside shells。',35:'wound around thick ropes。前面的 string 题干已经给了。',36:'this is the largest single cost 指前一句的 drying。expense = cost。',37:'防止牙膏成分分离。toothpaste 是一个词。',38:'cows … produce methane，feed … reduce this。',39:'seaweed absorbs nitrogen，absorb = take in。',40:'getting a licence。英式名词拼 licence。'}}
]});
