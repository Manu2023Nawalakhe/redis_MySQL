const service = require("../services/user.service");

module.exports = {

    create: async (req, res) => {
        const user = await service.createUser(req.body);
        res.json(user);
    },

    findOne: async (req, res) => {
        const user = await service.getUser(req.params.id);
        res.json(user);
    },

    findAll: async (req, res) => {
        const users = await service.getAllUsers();
        res.json(users);
    },

    delete: async (req, res) => {
        await service.deleteUser(req.params.id);
        res.json({ message: "Deleted" });
    }
};
