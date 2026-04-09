
const addresValidation=(address)=>{
    const requiredFields = ["fullName","phone","address","city","state","pincode",];

  for (const field of requiredFields) {
    if (!address?.[field] || String(address[field]).trim() === "") {
      return `${field} is required`;
    }
  }

  return null;   
}

module.exports=addresValidation;