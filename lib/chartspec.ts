export type Spec=
 |{kind:"sparkline";title:string;series:number[]}
 |{kind:"candles";title:string;candles:number[][]}
 |{kind:"diverging";title:string;items:{label:string;value:number}[]}
 |{kind:"slope";title:string;aLabel:string;bLabel:string;items:{label:string;a:number;b:number}[]}
 |{kind:"dumbbell";title:string;items:{label:string;lo:number;hi:number;cur:number}[]}
 |{kind:"share";title:string;series:{name:string;values:number[]}[]}
 |{kind:"heat";title:string;items:{label:string;values:number[]}[]}
 |{kind:"treemap";title:string;items:{label:string;value:number}[]};
