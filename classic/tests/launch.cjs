const {chromium}=require('playwright');
module.exports=async function launch(){
  if(process.env.CLASSIC_CHROMIUM_MODULE){
    const binary=await import(process.env.CLASSIC_CHROMIUM_MODULE);
    return chromium.launch({headless:true,executablePath:await binary.default.executablePath(),args:binary.default.args});
  }
  return chromium.launch({headless:true,...(process.env.CLASSIC_CHROMIUM_BIN?{executablePath:process.env.CLASSIC_CHROMIUM_BIN}:{})});
};
