import {projectType} from './projectType'
import {artistType} from './artistType'
import {programType} from './programType'
import {artAndTechnologyPageType} from './artAndTechnologyPageType'
import {communityPageType} from './communityPageType'
import {opportunityType} from './opportunityType'
import {eventType} from './eventType'
import {festivalType} from './festivalType'
import {articleType} from './articleType'
import {qaType, articleBlockTypes} from './articleBlocks'
import {readPageType, featuredArticleType} from './readPageType'
import {videoType} from './videoType'
import {watchPageType} from './watchPageType'
import {educationPageType} from './educationPageType'

export const schemaTypes = [
  projectType,
  artistType,
  programType,
  artAndTechnologyPageType,
  communityPageType,
  opportunityType,
  eventType,
  festivalType,
  articleType,
  readPageType,
  featuredArticleType,
  videoType,
  watchPageType,
  educationPageType,
  ...articleBlockTypes,
  qaType,
]
