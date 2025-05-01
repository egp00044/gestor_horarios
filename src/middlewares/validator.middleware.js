export const validateSchema = (schema) => (req, res, next) => {
    try{
        schema.parse(req.body);
        next();
    }catch(error){
        return res.status(400).json({
            error: error.errors.map((err) => ({
                message: err.message  // El mensaje de error asociado
            }))
        });
    }
}
