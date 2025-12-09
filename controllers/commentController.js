import Comment from "../models/commentModel.js";

export const addComment = async (req, res) => {
  try {
    const { description, post } = req.body;

    const userId = req.user._id;

    if (!description || !post) {
      return res.status(400).json({
        success: false,
        message: "Description and post ID are required",
      });
    }

    const comment = await Comment.create({
      description,
      post,
      user: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment,
    });
  } catch (error) {
    console.log("Add Comment Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};
