
export interface iModal{
   title: string; 
   msg: string; 
   bttClose: boolean | string; 
   bttEvent: boolean | string; 
   display: boolean; 
   modalEvent?: (event: any) => void;
   onClose: () => void; 
}

export interface iModalConfig{
   title: string;
   msg: string;
   btt1: boolean | string;
   btt2: boolean | string;
   display: boolean;
}